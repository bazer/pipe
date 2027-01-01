# Egna element i Pipe

Tillägg använder [den gemensamma blockformen](FLERRADIGT.md). Namn,
gränssnitt och register nedan är skisser. Inga paket behöver hämtas
för att läsa exemplen.

## Deklarativa paket

Läs [dokumenthuvudet](SYNTAX.md#dokumenthuvud) med en fast uppsättning
deklarationer. `package` ger den aktuella filen en paketidentitet.
`use` hämtar definitioner ur ett namngivet paket som värden har
tillgång till. Båda har `name` som standardegenskap. En definition
utan `package` gäller bara i det egna dokumentet.

Jämför [standardbiblioteket](../standard.pipe) och det lokala
[varningspaketet](exempel/deklarationer/info.pipe). Båda beskriver
element med samma byggstenar. Standardbiblioteket levereras med
språkversionen. Övriga paket registreras under ett lokalt alias,
som `info` i [exempeldokumentet](exempel/deklarationer/fore.pipe).
Ett paket får inte ersätta ett standardnamn, kapa ett annat alias
eller lägga till syntax som måste kännas igen före paketet. Vid en
beroendecykel ska läsaren visa kedjan och lämna berörda element orörda.

**Från definition till redigering.** Värden kan bygga samma gränssnitt
för ett deklarativt element som för ett element med egen kod.

| Operation | För `info.varning` |
| --- | --- |
| `parse` | Bind det namnlösa argumentet till `title`. Behåll kopplingen till källan och läs innehållet som block. |
| `render` | Skapa en ruta med tonen `warning`, rubriken bunden till `title` och blocken i `body`. |
| `edit` | Byt enbart titelvärdet. Om det saknas, lägg till egenskapen i deklarationen. |
| `write` | Skapa en ny förekomst med en pil och vanliga block i innehållet. |

[Vymallens tre byggstenar](VYMALLAR.md#tre-byggstenar) räcker för
de första nio elementen och varningen. Listor och tabeller använder
även [`repeat`](UPPREPNING.md). En värd kan översätta både
`headingFrom(title)` och `field:title` på rubrikplatsen till samma
bindning. Den pekar på egenskapen i den aktuella förekomsten.
`body` pekar på dess innehåll. Kontrollera roller och bindningar när
paketet läses. Bevara källan vid fel. En mall får aldrig starta kod.

Med ett eget radformat som i `bazer.tur` nedan räcker en vymall bara
till presentationen. För att läsa och ändra en tid behövs även en
läsare för rader och fält med källpositioner. En sådan kan senare bli
en gemensam byggsten. Här visar vi hur det kan fungera med egen kod.

## Samma dokument i tre miljöer

~~~text
h2|Kvällstur

[bazer.tur:format("1")|>>
18.00  Södra kajen
18.20  Fyren
22.00  Södra kajen
<<]

Ta med en [b|ficklampa].
~~~

| Miljö | Vad läsaren kan göra |
| --- | --- |
| Utan tillägget | Se originaltexten med namnet `bazer.tur`, kopiera den och redigera resten av dokumentet. |
| Med visningsstöd | Se tre hållplatser längs en tidslinje och växla till källtexten. |
| Med redigeringsstöd | Ändra tiden i ett fält, flytta en hållplats, lägga till och ta bort rader samt ångra. |

Det viktiga provet är att en person utan tillägg kan byta ”ficklampa”
mot ”pannlampa”. Nästa person ska fortfarande kunna öppna precis samma
tur i den visuella redigeraren. Källfilen innehåller hela resan.

## Vad som redan fanns

I [den äldre specifikationen](spec.pipe#L1-L5) finns `:using(standard, index)`.
[ASTExtensionElement](../src/elements/ASTExtensionElement.ts#L2-L7)
har ett namn och [ASTBase](../src/ast/astbase.ts#L110-L118) slår upp
registrerade element före de inbyggda. Det finns också kopplingar för
[HTML-export](../src/html/htmlencoder.ts#L92-L109) och
[HTML-import](../src/html/htmldecoder.ts#L229-L239).

Det är en början till lokal registrering. Den gamla
[avkodaren](../src/ast/ast.ts#L18-L34) tar bort okända element.
För dokument som delas mellan redigerare måste okända element i stället
överleva öppning, redigering i omgivningen och sparande byte för byte.

## Vem får läsa och skriva vad?

**Pipe äger gränserna.** Kärnan läser den kvalificerade beteckningen
`bazer.tur`, egenskaperna och hela blockets utsträckning. Ett tillägg
får inte ändra var nästa Pipe-element börjar. Inbyggda namn är reserverade.
Två leverantörer av samma element och format kräver ett medvetet val.
Installationsordningen får aldrig ändra dokumentets betydelse.

**Tillägget äger innehållets betydelse.** Det får tolka en egen grammatik,
återanvända Pipes läsare för markerade delar eller behandla allt som en
sträng. All indata kommer från det egna blocket. En tabell kan till exempel
be Pipe läsa cellernas inline-element efter att den hittat radgränserna.

**Redigeraren äger dokumentändringen.** Ett tillägg föreslår en ändring
inom sitt innehåll. Värdprogrammet kontrollerar att underlaget är aktuellt,
att ersättningarna ryms inom blocket och att de inte överlappar. Det
utökar en ordagrann ram om en ny rad kolliderar med avslutaren, läser om resultatet
och sparar åtgärden som ett enda steg i dokumentets ångrahistorik.

### Ett litet gränssnitt att prova

| Anrop | Resultat |
| --- | --- |
| `parse(source, properties)` | Modell, fel och positioner i originalet för varje redigerbar del. |
| `render(model)` | En beskrivning av vyn med text, rader, fält och åtgärder som värden kan visa. |
| `edit(model, action)` | Lokala ersättningar i befintlig källa och det förväntade resultatet. |
| `write(model)` | Text för ett nytt block eller en uttryckligen begärd omformatering. |

Till exempel anger användaren `18.05` som första avgång. Räkna positioner
från första tecknet i blockets innehåll. I den här TypeScript-skissen
använder vi UTF-16-index med inkluderande start och exkluderande slut.

~~~json
{ "start": 0, "end": 5, "expected": "18.00", "text": "18.05" }
~~~

~~~diff
-18.00  Södra kajen
+18.05  Södra kajen
~~~

De två mellanslagen, resten av turen och deklarationen förblir identiska.
Om någon hinner ändra raden i källäge ska den gamla åtgärden förkastas
och vyn uppdateras. Ett fel, en tidsgräns eller ett oväntat resultat
ska lämna det ursprungliga blocket intakt.

### Exempel på tilläggets egen kod

Här är ett begränsat JavaScript-exempel för just tidsändringen. Det
tar emot innehållet mellan blockets gränser. En rad består av ett
klockslag, ett eller flera mellanslag eller tabbar och ett platsnamn.
`match.index` räknar i originalsträngen även när filen har CRLF.

~~~js
function parse(source) {
    const stops = [];
    for (const match of source.matchAll(/([^\r\n]*)(?:\r\n|\n|$)/g)) {
        if (match.index === source.length) break;
        const row = /^((?:[01]\d|2[0-3])\.[0-5]\d)[ \t]+(\S.*)$/.exec(match[1]);
        if (!row) return { error: "Ogiltig hållplats", start: match.index };
        stops.push({ time: row[1], place: row[2], start: match.index });
    }
    return { stops };
}

function changeTime(stop, time) {
    return { start: stop.start, end: stop.start + stop.time.length,
             expected: stop.time, text: time };
}

function write(stops, lineEnding) {
    return stops.map(stop => stop.time + "  " + stop.place).join(lineEnding);
}
~~~

För ett nytt block väljer `write` två mellanslag. Om en befintlig fil
har en tabb på samma plats ska `changeTime` lämna den orörd. Värden
applicerar förslaget i minnet och anropar `parse` igen. Ett ogiltigt
klockslag eller en extra rad som smugit sig in i tidsfältet ska stoppas
innan filen ändras. Jämför därför även antal hållplatser, namn och
övriga tider med modellen före ändringen.

## Listor och tabeller

[Listorna och tabellen](LISTOR-TABELLER.md) ingår i [standardbiblioteket](../standard.pipe)
och har samma åtkomst som ett externt tillägg. Pipe läser
öppningen, egenskaperna och avslutningen även om tillägget saknas.
Inuti blocket avgör respektive tillägg vad en rad som börjar med `>`
betyder. I `code` är samma tecken en del av koden.

### Två möjliga sätt att dela upp arbetet

1. Tillägget får endast en sträng. Då kan listan och tabellen välja
   egna språk fritt, men båda måste känna igen länkar, formatering,
   skyddade tecken och ordagrann text för att kunna bädda in Pipe.
2. Tillägget får originalsträngen och tillgång till Pipes läsare för
   angivna intervall. **Jag föreslår alternativ 2.** Den som skriver ett
   eget format kan fortfarande ignorera läsaren helt. Tabellens tillägg
   kan återanvända den för att hitta de lodstreck som faktiskt delar celler.

Följande är en skiss på informationen som `parse` kan begära av värden.
Alla positioner räknas från början av samma oförändrade blockinnehåll.

~~~ts
type Span = { start: number, end: number }
type Line = { text: Span, ending: Span }
type Part = {
    kind: "text" | "escape" | "element" | "error",
    source: Span
}
interface BlockReader {
    lines(): readonly Line[]
    inline(range: Span): readonly Part[]
}
~~~

`lines()` skiljer källtext från dess radslut utan att trimma någonting.
`inline()` täcker hela det begärda intervallet i källordning, utan luckor
eller överlapp. Ett komplett element upptar en del även om det har barn.
Tillägget kan be värden att visa och redigera ett sådant intervall som
vanlig Pipe. Det behöver aldrig tolka innehållet i `code` på egen hand.

~~~text
> [code|git log | head|] | Visa historik
~~~

Den kompakta tabellen läser `> ` och ber om delarna i resten av raden. Den får ett
kodelement och texten ` | Visa historik`. Endast i delar av typen
`text` söker den efter ett avskiljande lodstreck med rätt omgivande
tecken. Gränserna gäller hela raden, inte varje enskild del. En del av
typen `error` stoppar strukturändringar på den osäkra raden.

Med `:syntax(cells)` hittar samma tillägg varje cell direkt genom
radmarkören och anropar `inline` på celltexten. Båda vägarna ger samma
rutnät och redigeringskommandon. Tillägget behåller formen och källans
positioner för att kunna skriva tillbaka ändringen på rätt sätt.

### När en post innehåller ett block

Vid [fri nästling](FRI-NASTLING.md) kan värden lämna över redan
avgränsade barn till listan. Listan avgör vilken post som äger
barnblocket. Den hoppar över dess källintervall innan den söker
nästa post. På så sätt förblir `>` i ett kodblock en del av koden.

Ett barn har kvar sina ursprungliga källpositioner även om gränserna
är indragna. Ingen marginal behöver tas bort eller läggas tillbaka.
Kontrollera `expected` och dokumentets version före skrivning. Om
ett ordagrant barn får en ny slutrad i sitt innehåll, utöka barnets
ram och verifiera hela det omgivande blocket.

### Samma redigeringskontrakt

Ett deklarativt paket anger [semantiska mål](SYNTAX.md#semantiska-mål)
med `target`. Värden beräknar urvalet i samma modell som vyn använder.
Rollen kontrollerar att operationen tillåts. Ett tillägg med egen kod
måste uppfylla samma krav på entydiga förekomster, giltig struktur
och en gemensam dokumentrevision.

| Steg | Lista | Tabell |
| --- | --- | --- |
| `parse` | Nivå, posttext, förälder och varje grens intervall | Radtyp, cellintervall, avgränsare och mellanrum |
| `render` | Lista med redigerbara poster och nivåkommandon | Rutnät med redigerbara celler och kolumnkommandon |
| `edit` | Flytta en gren med en borttagning och en insättning | Byt en cell med en ersättning eller lägg till en kolumn med en insättning per rad |
| `write` | Skapa en lista från en ny modell | Skapa en ny tabell eller justera kolumner på uttrycklig begäran |

Alla ändringar i en åtgärd avser samma version av källan. Kontrollera
`expected` för varje intervall, applicera från höger till vänster och
läs om blocket före godkännande. Stäm av resultatet mot avsedd struktur.

- **Flytta en gren.** Vid flytt sist i listan saknar sista innehållsraden
  ett eget efterföljande radslut. Flytta med rätt radgräns så att inga
  poster klistras ihop och ingen extra tomrad tillkommer. Radslutet
  närmast `<]` ägs av värden.
- **Skriv i en cell.** Om användaren skriver `A | B` som text i en cell
  behöver den kompakta tabellen skydda avgränsaren till `A \| B`.
  Med `:syntax(cells)` och i en listpost står `A | B` kvar.
  Prova detta med en visuellt redigerad
  länk i granncellen och kontrollera att dess källa är byte-identisk.
- **Infoga en kolumn.** Om en enda rad har fel antal celler ska hela
  kommandot stanna före sparande. Övriga korrekta rader ska inte ha fått
  var sin extra cell när användaren rättar raden och försöker igen.

När tillägget stängs av ska alla exempel fortfarande gå att öppna, flytta
som hela block och spara utan att deras innehåll skrivs om. Godkänn
visuell redigering först när ändringarna i [listan och båda tabellformerna](LISTOR-TABELLER.md)
kan produceras från den visuella vyn och återställas med ångra.

## Fördelning och installation

Börja med ett lokalt manifest och en implementation som värden laddar
efter användarens val. Ett tänkbart manifest för exemplet är

~~~json
{
  "package": "bazer/tur",
  "version": "1.3.2",
  "pipeApi": 1,
  "elements": [
    {
      "name": "bazer.tur",
      "format": "1",
      "layout": "block",
      "content": "literal",
      "capabilities": ["parse", "render", "edit", "write"]
    }
  ],
  "permissions": []
}
~~~

`"content": "literal"` anger att tillägget förväntar sig minst två
pilar. Kärnan hittar först gränserna med hjälp av pilarna i filen.
Den kan sedan kontrollera att formen stämmer med manifestet.

Håll isär dokumentets syntaxversion, paketversionen, elementformatet
och gränssnittets version. `[pipe:1.0]` väljer grammatiken för filen.
`format("1")` beskriver hur turen är skriven. `pipeApi` anger vilket
gränssnitt värden behöver erbjuda för körbar kod. Paketversionen
identifierar en utgåva av tillägget. Vid en ändring av en exakt
paketversion i `use` ska själva resan kunna stå kvar orörd.

Ett centralt register kan senare erbjuda följande arbetsgång.

1. Visa vilket element som saknas. Läsning fungerar även offline.
   Dokumentet får varken välja en nedladdningsadress eller starta kod.
2. På begäran söker värden efter elementnamn och format i ett valt
   register. Visa utgivare, kompatibilitet, version och behörigheter.
   Erbjud läsaren att fortsätta med källtext.
3. Efter ett aktivt installationsval kontrollerar värden paketets
   ursprung och innehåll mot registeruppgifterna. Lås vald version och
   kontrollsumma i projektets separata låsfil om gruppen vill dela miljö.
4. Kör egen kod isolerat med begränsad tid och minne. Utgångsläget är
   ingen åtkomst till filer, nätverk eller redigerarens gränssnitt.
   Värden visar en begränsad vymodell. Saknas en kompatibel körmiljö,
   behåll källvisningen.
5. Uppdatera eller ta bort paketet oberoende av dokumentet. En ny
   formatversion som kräver omskrivning får ett separat migreringsval
   med granskbar diff och möjlighet att avbryta.

## Vad vi bör bevisa först

Prova ett lokalt tillägg för turen innan vi bygger ett register. Testa
samma fil utan tillägg, med visningsstöd och med full redigering.
Byt en tid, ångra och skriv en felaktig rad. Pröva även hur ett okänt
block med en egen avslutare inuti kan överleva en ändring efter blocket.

~~~text
[bazer.exempel:format("2")|>>
h2|Det här är data
<]
|]
<<]

Vi ses klockan 18.00.
~~~

Byt tiden till 18.05 med tillägget avstängt. Den enda raden som
avslutar blocket är `<<]`. Alla byte fram till klockslaget ska vara
identiska. Upprepa med en okänd formatversion och ett avbrutet anrop.
Avgränsningen ska fungera även när tillägget aldrig svarar.

Börja med egna block. För egna inline-element återstår ett vägval.
Utan tillägget kan läsaren inte veta om `]` avslutar ett vanligt element
eller får förekomma i ordagrann text. En möjlighet är att alla
kvalificerade namn i löptext alltid har `|]` som avslutare. Pröva
den regeln på en länk med ett eget element innan vi öppnar för det.
