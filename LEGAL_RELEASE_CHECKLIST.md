# Legal Release Checklist

Stand: 6. Dezember 2026

Diese Liste enthält nur Punkte, die vor einer Veröffentlichung noch anhand der tatsächlichen Praxis geklärt oder ersetzt werden müssen.

## Release-Blocker

- **Echte E-Mail-Adresse einsetzen:** `BITTE-ERSETZEN@example.invalid` ist nur ein Entwicklungsplatzhalter. Vor dem offiziellen Betrieb muss er in `impressum.html` und `datenschutz.html` durch eine echte, dauerhaft erreichbare E-Mail-Adresse ersetzt werden. Eine bereits öffentliche Entwicklungsvorschau ist keine Freigabe dieser Angabe.
- **Staat der Verleihung bestätigen:** Marina muss anhand ihrer Erlaubnisurkunde mitteilen, in welchem Staat die Berufsbezeichnung „Hebamme“ verliehen wurde. Diese Angabe ist anschließend im Impressum zu ergänzen.
- **SMS-Kontakt und Datenschutztext abgleichen:** Klären, wer auf eingehende SMS zugreifen kann, wo diese gespeichert werden und welche Löschfristen gelten. Den aktualisierten Entwurf anhand der tatsächlichen Praxis prüfen.
- **Umgang mit Gesundheitsdaten dokumentieren:** Für Anfragen und eine mögliche Betreuung müssen Löschfristen, Zugriffsberechtigungen und der vorgesehene sichere Übermittlungsweg für Befunde oder andere Gesundheitsdaten festgelegt werden.
- **Rezensionen und Rechte prüfen:** Die Website zeigt einen lokal aufbereiteten Google-Review-Snapshot; Elfsight ist nicht mehr eingebunden. Vor offizieller Veröffentlichung Rechte und gegebenenfalls Zustimmungen der Verfasser zur Nutzung der Rezensionen sowie die aktuelle Datenschutzerklärung anhand der tatsächlichen Datenflüsse fachkundig prüfen. Herkunft und offene Fragen stehen in `src/data/reviews/README.md` und `src/assets/google-g.source.md`.
- **Hosting zum Release bestätigen:** Die Datenschutzerklärung beschreibt den aktuell im Repository eingerichteten Betrieb über GitHub Pages. Falls die veröffentlichte Website anders gehostet wird oder eine eigene Domain zusätzliche Dienste einschaltet, muss der Hosting-Abschnitt vor Veröffentlichung angepasst werden.
- **Abschließende fachkundige Prüfung:** Impressum und Datenschutzerklärung beruhen auf dem aktuellen Code und den bekannten Angaben. Vor Veröffentlichung sollten die vervollständigten Texte zusammen mit den tatsächlichen Praxisabläufen rechtlich geprüft werden.
