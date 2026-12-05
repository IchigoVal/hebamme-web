// Run against the local Vite preview. Set PREVIEW_SCREENSHOT_DIR to choose an output folder.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const baseUrl = new URL(process.argv[2] || 'http://127.0.0.1:5176/')
if (!baseUrl.pathname.endsWith('/')) baseUrl.pathname += '/'
const previewUrl = new URL('preview/background-compare.html', baseUrl)
const variants = ['original', 'a', 'b', 'c', 'd', 'e', 'f', 'g']
const sections = {
  hero: '.hero-section',
  leistungen: '#hebammenhilfe',
  anfragen: '#leistungen',
  vorstellung: '#vorstellung',
  bewertung: '#bewertungen',
  wissen: '#wissen',
  kontakt: '#kontakt',
}
const paints = {
  body: 'body',
  ...sections,
  header: '.site-header',
  contactPanel: '.contact-panel',
  contactProfile: '.contact-profile',
  serviceCard: '.marina-service',
  heroButton: '.hero-actions .btn--primary',
  contactButton: '.contact-actions .btn--primary',
  link: '.hero-inquiry-link',
}
const protectedPaints = ['kontakt', 'header', 'contactPanel', 'contactProfile', 'serviceCard', 'heroButton', 'contactButton', 'link']
const solidColors = { original: 'rgb(255, 253, 249)', a: 'rgb(250, 247, 245)', c: 'rgb(248, 244, 237)', d: 'rgb(245, 246, 240)' }
const contrastRoles = {
  4.5: [
    '.hero-section h1', '.eyebrow', '.hero-intro', '.hero-actions .btn', '.hero-inquiry-link',
    '.brand-subline', '.desktop-nav a', '.lang-switch__button',
    '.marina-services-heading h2', '.marina-services-introduction p', '.marina-service-title',
    '.marina-service-intro', '.marina-service-topics', '.marina-service-number',
    '.marina-service-text h4', '.marina-service-text li', '.marina-service-inquire', '.marina-service-close',
    '.services-section h2', '.service-card__number', '.service-card__body h3', '.service-card__body p',
    '.services-position__total', '.personal-section h2', '.personal-introduction',
    '.personal-approach', '.personal-draft', '.personal-portrait-placeholder',
    '.reviews-section h2', '.reviews-average', '.reviews-total', '.reviews-source', '.reviews-google-link',
    '.review-author', '.review-date', '.review-text', '.review-toggle', '.reviews-progress',
    '.faq-section h2', '.faq-list summary', '.faq-answer p', '.contact-identity p', '.contact-direct-phone',
    '.contact-copy h2', '.contact-copy > p', '.contact-checklist li', '.contact-actions .btn',
    '.mobile-contact .btn', '.footer-links a', '.footer-sources a',
  ],
  3: ['.marina-service-arrow', '.faq-toggle', '.review-rating', '.services-controls button:enabled'],
}

const folder = process.env.PREVIEW_SCREENSHOT_DIR
  ? path.resolve(process.env.PREVIEW_SCREENSHOT_DIR)
  : await mkdtemp(path.join(os.tmpdir(), 'hebamme-farbvergleich-'))
await mkdir(folder, { recursive: true })
console.log(`Screenshots werden hier gespeichert: ${folder}`)

const profile = await mkdtemp(path.join(os.tmpdir(), 'hebamme-background-preview-'))
const browser = spawn(process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new', '--hide-scrollbars', '--disable-gpu', '--no-first-run',
  '--remote-debugging-port=0', '--remote-allow-origins=*', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' })
let browserError
browser.on('error', error => { browserError = error })
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

async function waitFor(check, description) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const value = await check()
    if (value) return value
    await wait(50)
  }
  throw new Error(`${description} konnte nicht geladen werden.`)
}

function websiteSnapshot(selectors) {
  const frame = document.querySelector('#site')
  const site = frame?.contentDocument ?? document
  const view = site.defaultView
  return {
    text: site.querySelector('main').innerText,
    links: [...site.querySelectorAll('main a')].map(link => [link.getAttribute('href'), link.getAttribute('aria-label')]),
    images: [...site.querySelectorAll('main img')].map(image => [image.getAttribute('src'), image.alt]),
    layout: [...site.querySelectorAll('main > section')].map(section => [section.id, section.offsetTop, section.offsetWidth, section.offsetHeight]),
    paint: Object.fromEntries(Object.entries(selectors).map(([name, selector]) => {
      const element = site.querySelector(selector)
      const style = view.getComputedStyle(element)
      const fade = view.getComputedStyle(element, '::after')
      return [name, [style.backgroundColor, style.backgroundImage, style.color, fade.backgroundImage]]
    })),
  }
}

function visibleOverflow() {
  const frame = document.querySelector('#site')
  const site = frame.contentDocument
  const overflows = []
  for (const doc of [document, site]) {
    for (const element of [doc.documentElement, doc.body]) {
      if (element.scrollWidth > element.clientWidth + 1) {
        overflows.push(`${doc === document ? 'Vorschau' : 'Website'} ${element.tagName} (${element.scrollWidth}/${element.clientWidth})`)
      }
    }
  }
  for (const selector of ['.preview-controls', '#preview-options', '.preview-controls button', '#description']) {
    for (const element of document.querySelectorAll(selector)) {
      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height || element.getClientRects().length === 0) continue
      if (rect.left < -1 || rect.right > innerWidth + 1 || rect.top < -1 || rect.bottom > innerHeight + 1) {
        overflows.push(`Bedienleiste: ${element.textContent.trim()}`)
      }
    }
  }
  for (const element of site.querySelectorAll('.header-inner, .header-inner button, main > section, main .container, .hero-actions .btn, .marina-service, .contact-actions .btn, .mobile-contact .btn')) {
    const rect = element.getBoundingClientRect()
    if (rect.width && (rect.left < -1 || rect.right > frame.clientWidth + 1)) {
      overflows.push(`Website: ${element.className || element.tagName}`)
    }
  }
  return overflows
}

function checkSnapshot(actual, expected, context) {
  assert(actual.text === expected.text, `${context} Textinhalt`)
  const { text: actualText, ...actualProperties } = actual
  const { text: expectedText, ...expectedProperties } = expected
  for (const property of Object.keys(expectedProperties)) {
    assert.deepEqual(actualProperties[property], expectedProperties[property], `${context} ${property}`)
  }
}

function renderedContrasts(roles) {
  const site = document.querySelector('#site').contentDocument
  const view = site.defaultView
  const solid = color => {
    const channels = color.match(/-?[\d.]+/g).map(Number)
    return color.startsWith('color(srgb ')
      ? channels.map((value, index) => index < 3 ? value * 255 : value)
      : channels
  }
  const blend = ([r, g, b, alpha = 1], base) => (
    [r, g, b].map((value, index) => value * alpha + base[index] * (1 - alpha))
  )
  const luminance = channels => channels.map(value => value / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0)
  const ratio = (foreground, background) => {
    const ink = luminance(blend(foreground, background))
    const surface = luminance(background)
    return (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05)
  }
  function backgrounds(element) {
    const style = view.getComputedStyle(element)
    const color = solid(style.backgroundColor)
    const stops = style.backgroundImage.startsWith('linear-gradient(')
      ? [...style.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(match => solid(match[0]))
      : []
    const layers = stops.length ? stops : [color]
    const parent = element.parentElement
    if (!parent || layers.every(layer => (layer[3] ?? 1) === 1)) return layers
    return backgrounds(parent).flatMap(base => layers.map(layer => blend(layer, stops.length ? blend(color, base) : base)))
  }

  // Sample rendered text and icons over their actual surfaces, including each gradient stop.
  function measure() {
    return Object.entries(roles).flatMap(([minimum, selectors]) => selectors.flatMap(selector => (
      [...site.querySelectorAll(selector)].filter(element => (
        element.checkVisibility() && !element.closest('details:not([open]) > :not(summary)')
      )).map(element => {
        const colors = backgrounds(element)
        const ink = solid(view.getComputedStyle(element).color)
        return [selector, Number(minimum), Math.min(...colors.map(color => ratio(ink, color)))]
      })
    )))
  }
  const closed = measure()
  const details = [...site.querySelectorAll('.marina-service:first-of-type, .faq-list details:first-of-type')]
  const initiallyOpen = details.map(detail => detail.open)
  details.forEach(detail => { detail.open = true })
  try {
    return closed.concat(measure())
  } finally {
    details.forEach((detail, index) => { detail.open = initiallyOpen[index] })
  }
}

let socket
try {
  const port = await waitFor(async () => {
    if (browserError) throw browserError
    try {
      return (await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split(/\r?\n/)[0]
    } catch {
      return null
    }
  }, 'Browser (ggf. BROWSER_PATH setzen)')
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json())
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  let nextId = 0
  const pending = new Map()
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data)
    if (!pending.has(message.id)) return
    const { resolve, reject, timeout } = pending.get(message.id)
    pending.delete(message.id)
    clearTimeout(timeout)
    if (message.error) reject(new Error(message.error.message))
    else resolve(message.result)
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId
    const timeout = setTimeout(() => {
      pending.delete(id)
      reject(new Error(`Keine Browser-Antwort auf ${method}`))
    }, 8000)
    pending.set(id, { resolve, reject, timeout })
    socket.send(JSON.stringify({ id, method, params }))
  })
  async function evaluate(fn, ...args) {
    const expression = `(${fn})(...${JSON.stringify(args)})`
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  async function settle() {
    await evaluate(() => new Promise(resolve => {
      const timeout = setTimeout(resolve, 150)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        clearTimeout(timeout)
        resolve()
      }))
    }))
  }
  async function click(selector) {
    const { x, y } = await evaluate(selector => {
      const element = document.querySelector(selector)
      const rect = element.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      if (!element.contains(document.elementFromPoint(x, y))) throw new Error(`Klick verdeckt: ${selector}`)
      return { x, y }
    }, selector)
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 })
    await settle()
  }
  async function openSite(url, framed) {
    await send('Page.navigate', { url })
    await waitFor(() => evaluate((url, framed) => {
      if (location.href !== url) return false
      const site = framed ? document.querySelector('#site')?.contentDocument : document
      return site?.readyState === 'complete'
        && !!site.querySelector('.hero-section h1')
        && !!site.defaultView.getComputedStyle(site.documentElement).getPropertyValue('--header-height')
        && (!framed || !!site.querySelector('#local-background-preview'))
    }, url, framed), url)
    await evaluate(async framed => {
      const site = framed ? document.querySelector('#site').contentDocument : document
      await site.fonts.ready
    }, framed)
    await settle()
  }
  async function scrollToSection(selector) {
    await evaluate(async selector => {
      const site = document.querySelector('#site').contentDocument
      const section = site.querySelector(selector)
      section.scrollIntoView({ block: 'start', behavior: 'instant' })
      const view = site.defaultView
      const images = [...section.querySelectorAll('img')]
        .filter(image => {
          const bounds = image.getBoundingClientRect()
          return bounds.top < view.innerHeight && bounds.bottom > 0 && bounds.left < view.innerWidth && bounds.right > 0
        })
      for (const image of images) image.loading = 'eager'
      await Promise.all(images.map(image => image.decode()))
    }, selector)
    await settle()
  }
  async function capture(width, language, variant, label, selector) {
    await scrollToSection(selector)
    const screenshot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true })
    const target = path.join(folder, `${width}-${language}-${label}-${variant}.png`)
    await writeFile(target, Buffer.from(screenshot.data, 'base64'))
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  const desktop = { width: 1920, height: 1080, language: 'de' }
  const mobile = { width: 390, height: 844 }
  const failures = new Set()
  for (const { width, height, language } of [desktop, { ...mobile, language: 'de' }, { ...mobile, language: 'ru' }]) {
    const isMobile = width < 720
    const context = `${width}×${height}/${language}`
    const setViewport = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: isMobile })
    await setViewport(width, height)
    await openSite(previewUrl.href, true)
    const embeddedViewport = await evaluate(() => {
      const view = document.querySelector('#site').contentWindow
      return [view.innerWidth, view.innerHeight]
    })
    await setViewport(...embeddedViewport)
    await openSite(baseUrl.href, false)
    await evaluate(language => document.querySelector(`[data-lang-option="${language}"]`).click(), language)
    await evaluate(async () => { await document.fonts.ready })
    const production = await waitFor(async () => {
      const snapshot = await evaluate(websiteSnapshot, paints)
      return snapshot.paint.body[0] === solidColors.original ? snapshot : null
    }, `${context} Website-Original`)

    await setViewport(width, height)
    await openSite(previewUrl.href, true)
    const initial = await evaluate(() => ({
      language: document.querySelector('#site').contentDocument.documentElement.lang,
      selected: document.querySelector('[data-variant][aria-pressed="true"]').dataset.variant,
      collapsed: document.querySelector('#preview-options').hidden,
    }))
    assert.deepEqual(initial, { language, selected: 'original', collapsed: isMobile }, context)
    checkSnapshot(await evaluate(websiteSnapshot, paints), production, `${context} Original-Ansicht`)

    await scrollToSection(sections.vorstellung)
    const startingPosition = await evaluate(() => document.querySelector('#site').contentWindow.scrollY)
    assert(startingPosition > 0, `${context} sollte vor dem Variantenwechsel gescrollt sein`)

    const fingerprints = new Set()
    for (const variant of variants) {
      const label = `${context}/${variant}`
      if (isMobile) await click('#preview-toggle')
      assert.deepEqual(await evaluate(visibleOverflow), [], `${label} Überlauf mit geöffneter Bedienleiste`)
      await click(`[data-variant="${variant}"]`)
      const selected = await evaluate(() => ({
        pressed: [...document.querySelectorAll('[data-variant][aria-pressed="true"]')].map(button => button.dataset.variant),
        scroll: document.querySelector('#site').contentWindow.scrollY,
        collapsed: document.querySelector('#preview-options').hidden,
        style: document.querySelector('#site').contentDocument.querySelector('#local-background-preview')?.textContent,
        rules: document.querySelector('#site').contentDocument.querySelector('#local-background-preview')?.sheet?.cssRules.length,
      }))
      assert.deepEqual(selected.pressed, [variant], `${label} ausgewählte Variante`)
      assert.equal(selected.scroll, startingPosition, `${label} Scrollposition nach Umschaltung`)
      assert.equal(selected.collapsed, isMobile, `${label} Bedienleiste nach Umschaltung`)

      const { paint, ...structure } = await evaluate(websiteSnapshot, paints)
      const { paint: originalPaint, ...originalStructure } = production
      checkSnapshot(structure, originalStructure, label)
      const fingerprint = JSON.stringify(paint)
      assert(!fingerprints.has(fingerprint), `${label} berechnete Farben sind mit einer anderen Variante identisch (${selected.rules} Regeln, ${JSON.stringify(selected.style?.slice(0, 120))})`)
      fingerprints.add(fingerprint)

      if (variant === 'b') {
        assert(paint.body[1].startsWith('linear-gradient(') && paint.hero[1].startsWith('linear-gradient('), label)
      } else if (solidColors[variant]) {
        const hero = variant === 'original' ? 'rgb(245, 239, 231)' : solidColors[variant]
        assert.deepEqual(paint.body.slice(0, 2), [solidColors[variant], 'none'], `${label} Seitenhintergrund`)
        assert.deepEqual(paint.hero.slice(0, 2), [hero, 'none'], `${label} Hero-Hintergrund`)
      }
      if (variants.indexOf(variant) <= variants.indexOf('d')) {
        for (const role of protectedPaints) {
          assert.deepEqual(paint[role], originalPaint[role], `${label} geschützte Fläche ${role}`)
        }
      } else {
        for (const role of ['body', ...Object.keys(sections), 'contactPanel', 'contactProfile', 'serviceCard', 'heroButton', 'contactButton']) {
          assert.notDeepEqual(paint[role].slice(0, 2), originalPaint[role].slice(0, 2), `${label} Farbe ${role}`)
        }
      }
      assert.deepEqual(await evaluate(visibleOverflow), [], `${label} Überlauf`)

      const contrasts = await evaluate(renderedContrasts, contrastRoles)
      assert(contrasts.length > 40, `${label} zu wenige sichtbare Kontrastproben`)
      for (const [role, threshold, ratio] of contrasts) {
        if (ratio < threshold) failures.add(`${label} ${role}: ${ratio.toFixed(2)}:1, erforderlich ${threshold}:1`)
      }
      const minimumTextContrast = Math.min(...contrasts.filter(([, threshold]) => threshold === 4.5).map(([, , ratio]) => ratio))

      await evaluate(() => document.body.classList.add('capture'))
      for (const [name, selector] of Object.entries(sections)) {
        await capture(width, language, variant, name, selector)
      }
      await evaluate(() => document.body.classList.remove('capture'))
      await scrollToSection(sections.vorstellung)
      console.log(`${label}: sieben Ansichten, gleicher Inhalt und Scrollstand, Textkontrast mindestens ${minimumTextContrast.toFixed(2)}:1`)
    }

    if (isMobile) await click('#preview-toggle')
    await click('[data-variant="original"]')
    checkSnapshot(await evaluate(websiteSnapshot, paints), production, `${context} Rückkehr zum Website-Original`)
    assert.equal(await evaluate(() => document.querySelector('#site').contentWindow.scrollY), startingPosition, `${context} Scrollposition nach Rückkehr`)
    if (isMobile) await click('#preview-toggle')
    await click('#preview-toggle')
    assert(await evaluate(() => document.querySelector('#preview-options').hidden && document.querySelector('#preview-toggle').ariaExpanded === 'false'), `${context} einklappen`)
    await click('#preview-toggle')
    assert(await evaluate(() => !document.querySelector('#preview-options').hidden && document.querySelector('#preview-toggle').ariaExpanded === 'true'), `${context} ausklappen`)
  }
  if (failures.size) throw new Error(`Kontrastprüfung:\n${[...failures].join('\n')}`)
} finally {
  socket?.close()
  browser.kill()
}
