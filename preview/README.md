# Farbvergleich für Marinas Website

Im Projektordner mit `npm run dev -- --host 127.0.0.1 --port 5176` starten und den [lokalen Farbvergleich](http://127.0.0.1:5176/preview/background-compare.html) öffnen. Die Farbauswahl gehört ausschließlich zur Vorschau. „Original“ zeigt die regulären Farben des ausgecheckten Website-Stands.

| Auswahl | Charakter |
| --- | --- |
| Original | Bestehendes Creme und Rosé |
| A · Off-White | Gleichmäßiger warmer Grundton |
| B · Verlauf | Helle, sanfte Roséübergänge |
| C · Leinen | Papier mit einem Hauch Sand |
| D · Salbei | Helles Off-White mit Grünstich |
| E · Hafer & Ocker | Goldene Getreidetöne und erdige Akzente |
| F · Eukalyptus & Stein | Mineralisches Grün mit dunklem Blattgrün |
| G · Taupe & Pflaume | Gedämpfte Mauvetöne mit Pflaumenakzent |

Zum Vergleichen auf derselben Seite bis zur gewünschten Stelle scrollen und dort die Farbe wechseln. Besonders aussagekräftig sind die Kombination mit den Hauttönen im Hero, die geöffneten Leistungen und der Übergang von „Über Marina“ zu den Bewertungen. Mit `?variant=e`, `?variant=f` oder `?variant=g` lässt sich ein Entwurf direkt öffnen.

## Gesicherte Vergleichsbasis

Der vollständige Stand vor diesen Experimenten liegt auf `feature/native-reviews` und am Tag `checkpoint/before-color-studies-20261130` (Commit `874f4a0`). Der damalige lokale Hauptbranch ist zusätzlich als `checkpoint/main-before-color-studies-20261130` gesichert. Die neuen Entwürfe liegen auf `design/marina-color-studies`. Um den früheren Stand separat anzusehen, kann man ihn in einem zweiten Arbeitsverzeichnis öffnen:

```sh
git worktree add --detach ../hebammeWeb-vergleich-alt checkpoint/before-color-studies-20261130
```

Die Bilder unter `screenshots/` und `screenshots-full-v2/` dokumentieren die früheren Vergleiche vor den Farbstudien.
