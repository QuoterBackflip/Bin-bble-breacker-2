# Bubble-Breaker

Zufällige Videos aus selbst gewählten Quellen, ohne Algorithmus. Eigenständig, unabhängig von NIGHT·TV.

- `app/src/main/assets/core.js`: Quellen, Zufallsauswahl, Link-Erkennung, Suche nach neuen Kanälen
- `app/src/main/assets/lang.js`, `langs.js`: Übersetzungen (15 Sprachen)
- `app/src/main/assets/ui.js`, `index.html`: Oberfläche
- `app/src/main/java/…/MainActivity.java`: Android-Hülle (Datenabruf, Vollbild, Teilen)

APK: Bei jedem Hochladen baut GitHub sie automatisch. Unter **Actions → APK bauen** herunterladen: `…-apk` fürs Handy, `…-playstore` für den Play Store.
Gemerkte Videos sind nur Links; es wird nichts heruntergeladen.
Signiert wird mit dem geheimen Schlüssel aus dem GitHub-Geheimnis `SIGNIERUNG`. Fehlt es, wird mit `app/test.keystore` nur zum Testen gebaut.

## Sicherheit

`quellen.json` wird von den Apps etwa einmal am Tag geholt, ohne neue App-Version:

- `freigegeben`: Nur von diesen PeerTube-Seiten spielt die App Videos. Vor dem Eintragen prüfen: keine offene Anmeldung, erkennbarer Betreiber, saubere Inhalte.
- `laender`: Quellen je Land. `land` nennt die Länderkürzel (zwei Großbuchstaben), `lang` die Sprache. Ein neues Land erscheint in der App von selbst, sobald eine Quelle es nennt. `kind: commons` nimmt eine Kategorie von Wikimedia Commons samt Unterkategorien, zum Beispiel `Videos from Nigeria`. Vorschläge kommen per Mail mit fertigem Eintrag. Vor dem Eintragen ansehen; PeerTube-Seiten müssen auch in `freigegeben` stehen.
- `gesperrt`: einzelnes Video (`pt:…`, `ia:…`), Kanal (`ptchan|seite/kanal`) oder ganze Seite (`host:beispiel.org`). Die Kennungen stehen in jeder Melde-Mail.
