# Umsetzung des Kundengesprächs vom 6. Dezember 2026

Arbeitsbranch ist `design/customer-feedback`. `checkpoint/before-customer-feedback-20261206` zeigt auf `6d7204c` und sichert den Ausgangsstand inklusive der bereits lokal verfeinerten Navigationsfarbe. Ziel ist eine lokal prüfbare Fassung.

## Plan und Status

| Schritt | Aufgabe | Status |
| --- | --- | --- |
| 1 | SMS an die vorhandene Mobilnummer im Hero, Kontakt, mobilen Balken, Schnellkontakt und Impressum. Begleittexte und Datenschutzentwurf anpassen. | Umgesetzt |
| 2 | „Über Mich“ in Navigation und Abschnitt, Kontaktliste auf Name, Wohnort und errechneten Geburtstermin kürzen, alten Hinweis entfernen, kurzen Abschluss ergänzen. Deutsch und Russisch abgleichen. | Umgesetzt |
| 3 | Logosymbol nach Vorlage in Header, Footer und Rechtsseiten einsetzen, Favicon und Apple-Touch-Icon aktualisieren. Header-Wortmarke mit mittiger, leichter Berufszeile und feinen Strichen. | Umgesetzt |
| 4 | Helle Flächen aus Bewertungen und Profil abwechseln. Kontakt rechts beigefarben abtönen. Hero auf Mobile zentrieren und leichter setzen, dunklen Kontaktblock ausschließlich auf Mobile aufhellen. | Umgesetzt |
| 5 | Alle 56 deutschen Rezensionstexte als separate russische Fassungen hinterlegen und einzeln lesbar machen. Originale, Bewertungen und Reihenfolge erhalten. | Umgesetzt |
| 6 | Produktionsbuild und Tests ausführen. Desktop, Mobile, DE/RU, Kontaktziele, Hintergrundwechsel, Logo und Rezensionen im Browser prüfen. | Browserprüfung läuft |

## Entscheidungen

- Für den Namen gilt die bestehende Schreibweise „Marina Rymmer“. Die Bildvorlage liefert das Zeichen und seine Farbgebung. Die abweichenden Schreibweisen in der Vorlage und den Gesprächsnotizen werden nicht in die Namensdaten übernommen.
- SMS nutzt die bekannte Nummer und öffnet die Nachrichten-App des Geräts. Die Website sammelt oder versendet dabei selbst keine Nachricht. Der bestehende Anrufweg bleibt verfügbar.
- Die wörtliche Erwähnung eines früheren Kontaktwegs in einer Rezension bleibt Bestandteil des Originals.
- Die Übersetzungen werden mit dem verifizierten Snapshot verbunden und als Übersetzungen gekennzeichnet. Die Auswahl löst keine Anfrage an einen Übersetzungsdienst aus.

## Logoaufbereitung

Für den ersten Freistellversuch wurde der eingebaute ImageGen-Bildeditor mit der gelieferten Vorlage verwendet. Die Ausgabe hatte aufgehellte Ränder. Für die Website wird daher die daran und am Original abgeglichene Vektorfassung in `public/images/brand-mark.svg` ausgeliefert. `public/favicon.svg`, `public/favicon.png` und `public/apple-touch-icon.png` zeigen dasselbe Zeichen. Die PNGs wurden aus dem Vektor gerendert.

Prompt für den Freistellversuch:

> Use case: background-extraction. Edit target is the attached logo JPEG. Extract ONLY the actual pictorial logo mark above the typography, closely matching the original as a precise cutout. Preserve its exact silhouette, geometry, relative proportions and warm soft copper/apricot/rose gradient colors: open U-shaped outer crescent with two fine upward tips, inner enclosing droplet with two delicate leaf tips at top, and the small warm dusty-rose heart in the open center. The inner and outer negative space must be transparent. Remove paper background and every single letter, underline and decoration below the symbol. No added shapes, no shadow, no 3D, no halo, no redesign. Center mark nearly filling a square canvas with minimal even padding; real transparent alpha. Sharp beautiful brand asset suitable for use as website header logo and favicon.

## Prüfergebnisse und Freigabe

Hier werden die abgeschlossenen Prüfungen, verbleibende Punkte und die zur Freigabe offenen Texte ergänzt.
