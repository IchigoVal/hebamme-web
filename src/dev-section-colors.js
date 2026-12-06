import './dev-section-colors.css'

const toggle = document.createElement('button')
toggle.type = 'button'
toggle.className = 'dev-section-color-switch'
toggle.setAttribute('role', 'switch')
toggle.setAttribute('aria-label', 'Abschnittsfarben tauschen')
toggle.setAttribute('aria-checked', 'false')

toggle.addEventListener('click', () => {
  const swapped = document.documentElement.classList.toggle('dev-section-colors-swapped')
  toggle.setAttribute('aria-checked', String(swapped))
})

document.body.append(toggle)
