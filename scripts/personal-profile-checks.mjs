// Verify the localized introduction and typographic name mark.
export async function runPersonalProfileChecks({base,send,evaluate,screenshot,wait,click,assert,requests,translations}) {
  const cases=[]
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
      const mark = section.querySelector('.personal-mark')
      const copy = section.querySelector('.personal-copy')
      return {
        previous: section.previousElementSibling.id,
        next: section.nextElementSibling.id,
        strings: [...section.querySelectorAll('[data-i18n]')].map(element => [element.dataset.i18n, element.textContent]),
        media: section.querySelectorAll('img, iframe, picture, video').length,
        decorativeMark: mark.getAttribute('aria-hidden') === 'true',
        heading: section.querySelector('h2').id === section.getAttribute('aria-labelledby'),
        overflow: document.documentElement.scrollWidth > innerWidth,
        clipped: [...section.querySelectorAll('h2, p, .personal-mark')].some(element => element.scrollWidth > element.clientWidth + 1),
        mark: mark.getBoundingClientRect().toJSON(),
        copy: copy.getBoundingClientRect().toJSON(),
      }
    })()`)
    const expected=['initials','title','introduction','approach'].map(key=>['profile.'+key,translations[language].profile[key]])
    check(JSON.stringify(actual.strings)===JSON.stringify(expected),'localized profile copy is present')
    check(actual.previous==='leistungen'&&actual.next==='bewertungen','profile is between inquiry cards and reviews')
    check(actual.decorativeMark&&actual.heading&&actual.media===0,'profile has a decorative text mark and a labelled section')
    check(!actual.overflow&&!actual.clipped,'no horizontal overflow or clipped profile copy')
    check(width<720 ? actual.copy.top>=actual.mark.bottom && actual.mark.height<=88 : actual.copy.left>actual.mark.right,'mobile stacks a compact name mark above the copy and desktop uses separate columns')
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
  assert(JSON.stringify(fallback)===JSON.stringify([german.initials,german.title,german.introduction,german.approach]),'German introduction and profile copy work without JavaScript')
  await send('Emulation.setScriptExecutionDisabled',{value:false})
  assert(!requests.some(url=>/^https?:/.test(url)&&new URL(url).origin!==new URL(base).origin),'profile introduces no external requests')
  return cases
}
