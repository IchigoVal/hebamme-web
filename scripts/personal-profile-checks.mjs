// Verify the localized introduction draft and reserved portrait space.
export async function runPersonalProfileChecks({base,send,evaluate,screenshot,wait,click,assert,requests,translations}) {
  const cases=[]
  const keys=['portrait','draft','title','introduction','background','approach']
  for (const width of [320,375,390,768,1024,1440]) for (const language of ['de','ru']) {
    const label=width+'/'+language
    const check=(value,message)=>assert(value,label+': '+message)
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<720})
    await send('Emulation.setEmulatedMedia',{features:[]})
    await send('Page.navigate',{url:base})
    await wait(500)
    await click('[data-lang-option="'+language+'"]')
    await evaluate('document.fonts.ready')
    await evaluate("document.querySelector('#vorstellung').scrollIntoView({block:'start',behavior:'instant'})")
    await wait(400)
    const actual=await evaluate(`(() => {
      const section = document.querySelector('#vorstellung')
      const portrait = section.querySelector('.personal-portrait')
      const copy = section.querySelector('.personal-copy')
      return {
        previous: section.previousElementSibling.id,
        next: section.nextElementSibling.id,
        strings: [...section.querySelectorAll('[data-i18n]')].map(element => [element.dataset.i18n, element.textContent]),
        media: section.querySelectorAll('img, iframe, picture, video').length,
        placeholder: Boolean(portrait.querySelector('.personal-portrait-placeholder [data-i18n="profile.portrait"]')),
        draftFields: [...section.querySelectorAll('.personal-introduction, .personal-approach')]
          .reduce((count, paragraph) => count + paragraph.textContent.split('[').length - 1, 0),
        heading: section.querySelector('h2').id === section.getAttribute('aria-labelledby'),
        overflow: document.documentElement.scrollWidth > innerWidth,
        clipped: [...section.querySelectorAll('h2, p, .personal-portrait-placeholder')].some(element => element.scrollWidth > element.clientWidth + 1),
        portrait: portrait.getBoundingClientRect().toJSON(),
        copy: copy.getBoundingClientRect().toJSON(),
      }
    })()`)
    const expected=keys.map(key=>['profile.'+key,translations[language].profile[key]])
    check(JSON.stringify(actual.strings)===JSON.stringify(expected),'localized profile copy is present')
    check(actual.previous==='leistungen'&&actual.next==='bewertungen','profile is between inquiry cards and reviews')
    check(actual.placeholder&&actual.heading&&actual.media===0,'portrait is a labelled placeholder without a real or remote image')
    check(actual.draftFields===4,'draft exposes explicit gaps for Marina to complete')
    check(!actual.overflow&&!actual.clipped,'no horizontal overflow or clipped profile copy')
    check(width<720 ? actual.copy.top>=actual.portrait.bottom && actual.portrait.height<=209 : actual.copy.left>actual.portrait.right,'mobile stacks a compact portrait above the copy and desktop uses separate columns')
    if ([320,390,1440].includes(width)) await screenshot(width+'-'+language+'-personal-profile')
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    check(await evaluate("getComputedStyle(document.querySelector('#vorstellung')).visibility==='visible' && getComputedStyle(document.querySelector('#personal-heading')).opacity==='1'"),'profile remains visible with reduced motion')
    cases.push({width,language})
    console.log('Personal profile checked '+label)
  }
  await send('Emulation.setScriptExecutionDisabled',{value:true})
  await send('Page.navigate',{url:base})
  await wait(500)
  const fallback=await evaluate("[...document.querySelectorAll('#vorstellung [data-i18n]')].map(element => element.textContent)")
  const german=translations.de.profile
  assert(JSON.stringify(fallback)===JSON.stringify(keys.map(key=>german[key])),'German introduction and profile copy work without JavaScript')
  await send('Emulation.setScriptExecutionDisabled',{value:false})
  assert(!requests.some(url=>/^https?:/.test(url)&&new URL(url).origin!==new URL(base).origin),'profile introduces no external requests')
  return cases
}
