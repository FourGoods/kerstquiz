# Kerstquiz in Quizrondje-stijl: overdracht

Dit is jouw kerstquiz (versie van 29-11, 8 rondes, 68 vragen) met een nieuw ontwerp voor het tv-scherm en de telefoon. De vragen, de antwoordcontrole en het spelverloop zijn gelijk gebleven. De server hoeft niet te veranderen.

## Wat zit erin

| Bestand | Wat het is |
|---|---|
| `host.html` | Het scherm voor tv of beamer: lobby met QR-code, vragen, antwoordoverzicht, tussenstand, einduitslag. |
| `deelnemer.html` | Het scherm op de telefoon: naam invullen, antwoorden, eigen resultaat per ronde. |
| `quizrondje.js` | Alle 68 vragen, de antwoordcontrole en de puntentelling. Host en deelnemer laden allebei dit bestand. |
| `quizrondje.css` | De huisstijl: kleuren, lettertypes, knoppen. Ook gedeeld door host en deelnemer. |
| `beeld/logo.svg` | Het logo linksboven. |
| `beeld/icoon.svg` | Het icoontje in het browsertabblad. |

De twee HTML-bestanden werken niet los. Zonder `quizrondje.js` blijft het scherm leeg, zonder `quizrondje.css` zie je kale tekst.

## Plaatsen op de server

1. Bewaar eerst een kopie van je huidige `host.html` en `deelnemer.html`.
2. Zet alle bestanden naast elkaar in de map waar je huidige `host.html` staat, met `logo.svg` en `icoon.svg` in een submap `beeld`.
3. Laat de map `elementen/` staan waar hij staat. De quiz verwijst naar dezelfde paden als jouw versie (`elementen/ronde_1/...`).
4. Aan de server zelf (Node + Socket.IO) verandert niets.

Zo ziet de map er daarna uit:

```
host.html
deelnemer.html
quizrondje.js
quizrondje.css
beeld/logo.svg
beeld/icoon.svg
elementen/...        (jouw bestaande media)
```

## Wat gelijk is gebleven

- Socket-events: `update-status`, `zet-vraag`, `update-deelnemers`, `update-ingezonden`, `quiz-gereset`, `volgende-vraag`, `registreer-deelnemer`, `sla-antwoord op`, `reset-quiz`, `toon-eindstand`.
- Speciale codes: `-101` t/m `-107` voor het overzicht na ronde 1 t/m 7, index `68` voor het overzicht na ronde 8, daarna `toon-eindstand`.
- Subfases bij film en muziek: `fragment`, `vraag`, `antwoord_fragment`, en `antwoord_foto` in ronde 3.
- De vorm van elk verstuurd antwoord (bijvoorbeeld `A -> B -> C -> D`, of groepjes gescheiden door `|`).
- De antwoordcontrole: vergeleken met jouw `isAntwoordJuistHost` op ruim 10.000 antwoorden, zonder verschillen.
- De naam van de speler wordt bewaard onder dezelfde sleutel (`huidigeDeelnemerNaam`).

## Wat anders werkt

- **Automatisch doorlopen.** Een vraag sluit na 45 seconden (80 bij de geheugenvragen), of eerder als iedereen heeft geantwoord.
- **Antwoordoverzicht.** Blijft 40 seconden staan en gaat dan vanzelf naar de tussenstand.
- **Tussenstand.** Toont de top 5 en wacht tot de host op "Start ronde N" klikt. Vanaf ronde 2 staat erbij hoeveel plekken iemand is gestegen of gezakt.
- **Film en muziek.** Het fragment start vanzelf en gaat na afloop door naar de vraag. Blokkeert de browser het afspelen, dan staat er een startknop.
- **Bediening.** Eén i-knopje rechtsonder met pauze, volgende, volledig scherm en opnieuw beginnen. Sneltoetsen: P, N en F.
- **Boodschappenlijst op de telefoon.** Je tikt de items in volgorde aan in plaats van te slepen.
- **Telefoon.** Toont geen afbeeldingen, wel na elke ronde het eigen totaal en de eigen plek.
- **Pauze.** Stopt alleen de klok op het tv-scherm; de klok op de telefoons loopt door.

## Vragen aanpassen

De vragen staan bovenin `quizrondje.js` in de lijst `V`, één regel per vraag. Tekst, opties en mediapaden kun je daar wijzigen. Verander je een goed antwoord, pas dan ook de regel voor die vraag aan in de functie `isJuist` in hetzelfde bestand; die bepaalt wat goed gerekend wordt.

## Testen

- Op de server werkt alles zoals je gewend bent: open `host.html` op de tv, scan de QR-code met een telefoon.
- Zonder server oefenen kan ook: open `host.html?demo&spelers=18`. Er doen dan 18 nagespeelde spelers mee. Met `&snel` erachter loopt alles versneld, met `&ronde=4` begint de quiz bij ronde 4.

## Nog niet getest

- De echte server op Render met echte telefoons en een echte tv. Alles is tot nu toe alleen in de demo en op nagebootste schermformaten getest.
- Vanzelf afspelen van video en audio op een smart-tv.
- De video's zijn `.mov`. Dat speelt in Chrome; in andere browsers en op smart-tv's is het niet zeker. Omzetten naar `.mp4` is veiliger.

## Opgevallen in de inhoud (niet aangepast)

- Ronde 2, vraag 7 en 8 zijn exact dezelfde vraag met dezelfde afbeelding.
- Ronde 3, vraag 5 en 6 vragen om 3 ingrediënten te benoemen, maar er is 1 goed antwoord (Rum, Marsepein).
- Het audiofragment van ronde 2, vraag 3 duurt 113 seconden.
- Een deel van de foto's is 4 tot 7 MB groot. Verkleinen maakt het laden op de tv sneller.
