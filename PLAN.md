# Pipe – ett dokument, två sätt att skriva

**Vision.** Två personer ska kunna turas om att skriva i samma `.pipe`-fil.
Den ena arbetar i en vanlig texteditor, den andra redigerar dokumentet som
det ser ut för läsaren. I Git ska båda kunna se precis vad som ändrats.

**Målet för WYSIWYG.** Allt som går att uttrycka i Pipe ska gå att skapa
och ändra visuellt. Källtexten runt ändringen ska förbli orörd.

**Förslag att pröva.** Börja med en kort artikel eller instruktion som flera
personer redigerar. Pröva [syntaxen](docs/SYNTAX.md) på riktiga texter innan vi
låser grammatiken. Den [tekniska genomgången](docs/OVERSIKT.md) beskriver vad som
finns i 2019 års kod.

## Det första provet

Öppna [Kvällstur till fyren](docs/exempel/grund.pipe) i en texteditor. De här
tre raderna ska visas som början av **ett och samma stycke** i den visuella
redigeraren.

```text
Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00.
Överfarten tar tjugo minuter.
Ta med en varm tröja och en ficklampa.
```

En skribent [ändrar tiden](docs/exempel/tid.pipe) i källtexten. En annan
[markerar två ord med fetstil](docs/exempel/fetstil.pipe) i den visuella vyn
av originalet. Efter sammanfogning ska granskaren se exakt de här ändringarna.

```diff
-Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00.
+Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.30.
-Ta med en varm tröja och en ficklampa.
+Ta med en [b|varm tröja] och en ficklampa.
```

Länken ligger på en ändrad rad men ska behålla sitt exakta skrivsätt.
Längre ned i filen står `[h2|Vid hård vind]`. Redigeraren får inte passa
på att förkorta den rubriken till `h2|Vid hård vind`.

**Vad vi redan vet.** De fyra exempelfilerna beskriver önskat resultat.
Med `git merge-file` blev resultatet i båda riktningarna identiskt med
[det förväntade dokumentet](docs/exempel/tillsammans.pipe). När hela stycket
stod på en rad gav samma ändringar en konflikt. Ändringar på samma eller
angränsande rader kan fortfarande krocka. Det som återstår att visa är
att en riktig redigerare producerar filerna och läser tillbaka dem rätt.

### Prova sammanfogningen

Kör från projektets rot i Bash med Git och `cmp`. Flaggan `-p` gör att
Git skriver resultatet till terminalen i stället för att ändra första
filen. Här skickas resultatet direkt till `cmp`. Om båda jämförelserna
lyckas visas bara bekräftelsen på sista raden.

```bash
(
  set -euo pipefail
  cd docs/exempel
  git merge-file -p tid.pipe grund.pipe fetstil.pipe | cmp - tillsammans.pipe
  git merge-file -p fetstil.pipe grund.pipe tid.pipe | cmp - tillsammans.pipe
  echo "Båda sammanfogningarna gav förväntat resultat."
)
```

## Löftena som styr designen

| Löfte | Så prövar vi det |
| --- | --- |
| Texten går att läsa och skriva för hand | En ny läsare kan hitta mötesplats, tid och packning direkt i filen. Efter ett exempel kan läsaren lägga till en rubrik och markera en fras. |
| Hela språket går att redigera visuellt | För varje funktion kan användaren skapa, se, ändra, ta bort och ångra den utan källäge. Även länkadresser och andra egenskaper har ett gränssnitt. |
| Öppna och spara ger tom diff | Jämför filerna byte för byte. Variera radslut, blankrader, alternativa skrivsätt och eventuell UTF-8-signatur. Prova även en fil utan avslutande radslut. |
| En lokal ändring förblir lokal | Ett ordbyte ändrar bara ordet. Fetstil infogar endast nödvändiga avgränsare. Strukturändringar får även beröra de gränser som faktiskt flyttas. Ange tillåtna ändringar i varje test i förväg. |
| Vyerna håller med varandra | Efter varje ändring och ny inläsning är text, block, formatering och egenskaper desamma. Ångra återställer även de ursprungliga källtecknen. |
| En halvskriven fil går att öppna | Visa felet på rätt plats, bevara originalet och låt användaren arbeta vidare i andra block. Osäker omskrivning stoppas innan den sparas. |

Fullt visuellt stöd gäller dokumentets betydelse, även när två stavningar ger
samma rubrik. En dialog för länkmål räknas. Ett fält som kräver att användaren
kan skriva Pipe-kod räknas inte. En funktion som saknar ett visuellt arbetssätt
förblir ett experiment. Det gäller även framtida tillägg. Import från andra
format och exakt sidlayout för utskrift får egna krav om vi väljer att ta med dem.

## Arbetsordning

### 1. Bestäm språket genom att skriva

Utgå från skrivproven i [syntaxförslaget](docs/SYNTAX.md). Utöka utflykten,
mötesprotokollet och den tekniska instruktionen för hand. Skriv också om ett
avsnitt ur Pipes egen specifikation med de regler vi vill prova.

Låt en läsare återberätta innehållet, rätta ett ord och göra en länk av en
fras. Rita motsvarande visuella redigering och skriv förväntad diff innan
någon bygger den. Anteckna varje gång läsaren måste gissa var ett uttryck
slutar. Pröva då två skrivsätt på just den meningen.

**Klart när** varje konstruktion i första försöket har källtext, avsedd
visning, redigeringssteg, förväntad diff och ett motexempel. Besluta i
synnerhet om radslut, kortformer och länkarnas läsbarhet.

### 2. Bevara det gamla som referens

Spara ett litet urval från `a2161ea` med indata, förväntat träd och HTML.
Ta med [den gamla exempelartikeln](https://github.com/bazer/pipe/blob/a2161eaaeecf109032cb0fffb265c9e3c182c3fb/tests/testfiles/markup.pipe).
Håll isär körbara dokument från 2019 och senare syntaxskisser.
[Den senare artikeln](tests/testfiles/markup.pipe) blandar former och
lämpar sig även som prov på felhantering.

Behåll TypeScript för det första försöket. Skapa ett reproducerbart bygge
och testkommando för den nya kärnan. Låt filtesterna vänta på sina läsningar.
Den gamla läsaren kan köras isolerat som jämförelse. För en äldre fil ska
eventuell migrering vara uttrycklig, visa diff och skriva till en ny fil.

**Klart när** referensproven går att köra från en ren klon. Lägg också
in tidsgränser för de fall som har låst parsern, exempelvis `|hej`.

### 3. Bevisa att en ändring kan sparas utan följdändringar

Bygg bara det som behövs för utflykten, först i minnet. Läs texten med
exakta positioner, visa stycken, rubriker, länkar, fast mellanslag och
fetstil i en enkel dokumentmodell. Prova kommandona för att ändra tid,
markera en fras, byta länkmål och ångra. Läs om resultatet från disk.

**Klart när** kommandona producerar exakt de förväntade exempelfilerna.
Kör även med CRLF, utan avslutande radslut och med en okänd konstruktion
i ett annat stycke. Om modellen tvingar oss att skriva om hela dokumentet
behöver vi lösa det här innan vi utökar språket.

### 4. Gör samma prov i två riktiga redigeringslägen

Bygg en liten redigerare med källäge, visuell vy och möjlighet att granska
diffen. Börja med en gemensam ångrahistorik. Prova att flytta markören
över en formatgräns, skriva mitt i en länk, dela och slå ihop stycken,
klistra in text och växla vy med en aktiv markering. Prova sedan
överlappande fetstil och kursiv, kombinerade tecken och emoji.

**Klart när** en person kan skapa hela utflykten visuellt från tom fil
och en annan kan fortsätta i källtexten. Jämför innehåll och formatering
för nyskapade dokument, exakta källändringar för befintliga.
Kör sedan åt andra hållet. Spara, stäng och öppna mellan stegen.
Prova alla giltiga konstruktioner, inklusive
kombinationer, utan att förlora innehåll eller ändra ovidkommande källtext.

### 5. Använd Pipe för att skriva om Pipe

Skriv den korta språkhandledningen i Pipe, exportera den till HTML och
granska diffarna från en verklig redigeringsomgång. Lägg till listor,
kod, bilder, referenser och tabeller i den ordning egna dokument kräver.
Ta in en funktion i taget med samma prov som i steg 1–4. En tabell är
exempelvis klar först när en användare kan lägga till en kolumn visuellt
och ändra en cell utan att alla andra kolumner justeras i källtexten.

**Första publicerbara versionen** har en liten beskriven grammatik,
en fungerande redigerare i båda lägena och gemensamma testfall som även en
annan implementation kan köra. Alla funktioner i den versionen uppfyller
löftena ovan.

## Förslag till teknisk lösning

Spara originaltexten och låt ett syntaxträd peka ut exakta teckenintervall
i den. Här hör även blanksteg, avgränsare och ofullständiga uttryck hemma.
Härled en dokumentmodell för den visuella vyn där samma rubrik kan ha
flera skrivsätt. Koppla varje redigerbar del tillbaka till källan.

När användaren ändrar tid ersätts just tidsangivelsen. Vid fetstil infogas
två avgränsare. Läs om texten och kontrollera att den ger avsedd modell
innan ändringen godtas. Börja gärna med att läsa om hela filen i minnet.
I den sparade filen ska alla byte utanför de berörda intervallen vara
oförändrade.

Den gamla `AST.decode` tar bort okända element och kommentarer, och
`Writer` skapar ny text från trädet. De kan hjälpa oss förstå dokumentet
men förlorar information som behövs för trogen redigering. Använd en
separat skrivare för nya dokument och uttrycklig omformatering. HTML är
en vy och ett utbytesformat. Den sparade Pipe-filen ska räcka för att
återskapa hela dokumentet utan dold information från redigeraren.

**Nästa beslut.** Läs utflykten som vanlig text och prova att skriva om den
för hand. Om vi trivs med hur stycken, formatering och länkar läses, är det
första kodarbetet att få just det dokumentet genom steg 2 och 3.
