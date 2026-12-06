const palettes = {
  e: {
    description: 'Hafer und Ocker verbinden warme Papierflächen mit Honigtönen und einem Nussbraun im Kontakt.',
    colors: {
      'surface-profile': '#E7D5AF',
      'surface-reviews': '#F9F4E8',
      'paper': '#FFFCF5',
      'cream': '#F5E9D4',
      'sand': '#EADBBB',
      'rose': '#EADBB9',
      'care-card': '#F0E4C9',
      'care-card-open': '#EAD9B4',
      'clay': '#8C5C33',
      'clay-dark': '#7C4C26',
      'cocoa': '#443225',
      'ink': '#30271F',
      'ink-soft': '#5D503F',
    },
  },
  f: {
    description: 'Eukalyptus und heller Stein rahmen die warmen Fotos. Dunkles Blattgrün führt durch die Seite.',
    colors: {
      'surface-profile': '#D5E3DB',
      'surface-reviews': '#EDF2EE',
      'paper': '#FBFDFB',
      'cream': '#E8EFEC',
      'sand': '#D6E5DD',
      'rose': '#D6E3DC',
      'care-card': '#D5E4DC',
      'care-card-open': '#C7DBD1',
      'clay': '#3C6B60',
      'clay-dark': '#2C5C50',
      'cocoa': '#24423A',
      'ink': '#24342E',
      'ink-soft': '#475B52',
    },
  },
  g: {
    description: 'Pudrige Malvenflächen wechseln mit warmem Taupe. Dunkle Pflaume setzt markante Akzente.',
    colors: {
      'surface-profile': '#E2D1DF',
      'surface-reviews': '#F4EDF1',
      'paper': '#FDF9FB',
      'cream': '#EFE5EB',
      'sand': '#E8D9E2',
      'rose': '#E8D8E3',
      'care-card': '#E5D3E1',
      'care-card-open': '#DCC6D7',
      'clay': '#80586F',
      'clay-dark': '#684458',
      'cocoa': '#45303E',
      'ink': '#34272F',
      'ink-soft': '#5E4C58',
    },
  },
}

const sectionStyles = `
  :root { --section-light: var(--surface-reviews); --section-warm: var(--surface-profile); }

  .site-header {
    background: color-mix(in srgb, var(--paper) 97%, transparent);
  }

  .hero-section {
    background-image: linear-gradient(to bottom, var(--section-light) 0%,
      var(--section-light) calc(100% - 6rem), var(--section-warm) 100%);
  }

  .marina-services-section {
    background-image: linear-gradient(to bottom, var(--section-warm) 0%,
      var(--section-warm) calc(100% - 5rem), var(--section-light) 100%);
  }

  .marina-service { background-color: var(--care-card); }
  .marina-service[open] { background-color: var(--care-card-open); }
  .marina-service-text { background-color: var(--paper); }

  .lang-switch__button.is-active, .marina-service-number {
    background: color-mix(in srgb, var(--clay-dark) 11%, transparent);
  }

  @media (hover: hover) {
    .marina-service:not([open]) summary:hover {
      background: color-mix(in srgb, var(--clay-dark) 11%, transparent);
    }
  }

  .marina-services-introduction { border-color: var(--clay); }
  .marina-service-topics, .contact-copy > p { color: var(--ink-soft); }
  .btn--secondary, .btn--light { border-color: var(--clay); }
`

export const editorialVariants = Object.fromEntries(Object.entries(palettes).map(([id, { colors, description }]) => {
  const tokens = Object.entries(colors).map(([name, value]) => `--${name}: ${value};`).join('\n')
  const { 'surface-reviews': light, 'surface-profile': tint, 'clay-dark': accent } = colors

  return [id, {
    description,
    background: `linear-gradient(to right, ${light} 40%, ${tint} 40% 70%, ${accent} 70%)`,
    css: `:root { ${tokens} --line: color-mix(in srgb, var(--ink) 23%, transparent); } ${sectionStyles}`,
  }]
}))
