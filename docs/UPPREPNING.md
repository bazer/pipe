# Namngivna innehållsplatser och upprepning

**Valt för [syntaxförslaget](SYNTAX.md#namngivna-platser-och-upprepning) är A och B.**
[Standardbiblioteket](../standard.pipe) använder A för `ul` och `ol`
och skriver ut vyn enligt B för `table`. Skribenten behåller `>`,
`>>`, `^` och [de båda sätten att skriva en tabell](LISTOR-TABELLER.md).
[Resepaketet](exempel/deklarationer/upprepning.pipe) använder samma
listvy med egna platsnamn.

## En plats och en samling

Behåll [vymallens](VYMALLAR.md#tre-byggstenar) `field` för enskilda
värden. Ge `body` ett valfritt namn och lägg till **en** byggsten för
ordnade samlingar, `repeat`. Inuti en upprepning gäller namnen den
aktuella posten. Två olika poster får därför ha var sin `body:label`.

| Bindning | Vad den pekar på | Redigering |
| --- | --- | --- |
| `field:title` | En egenskap på varningsrutan | Ändra titeln |
| `body:label` | En listposts formaterade text | Skriv mitt i en länk |
| `body:details` | Noll eller flera block som hör till posten | Lägg in ett kodblock |
| `repeat:items` | Listans poster i källordning | Flytta en gren |
| `repeat:rows` | Tabellens rader, inklusive en eventuell rubrikrad | Infoga en rad |
| `repeat:cells` | Cellerna i den aktuella raden | Flytta till nästa cell |

En tom cell har en plats med tomt innehåll. En saknad cell har ingen
plats alls. Den skillnaden avgör om det är säkert att lägga till en
kolumn. Samma regel låter en post utan detaljer ta emot sitt första
kodblock utan att det behövs någon platshållare i filen.

## A. Beskriv strukturen och låt rollen välja vyn

### Lista

~~~text
[element:ul|>
  placement:block
  [content|>
    [repeat:items:line(">"):depth(level)|>
      body:label:as(inline)
      body:details:as(blocks)
    <]
  <]
  view:list:style(bullet)
<]
~~~

`line(">")` börjar en post. `depth(level)` räknar sammanhängande
markörer före det första mellanslaget och sparar antalet i `level`.
Vid `> > 10 kg` är nivån ett och texten börjar med `> 10 kg`.
Resten av raden blir `label`. Efterföljande avgränsade barnblock
hamnar i `details` på den senaste posten. Ett barn före första
posten saknar ägare och ger fel. En numrerad lista har samma
innehållsregel och `view:list:style(number)`.

~~~text
[ol|>
> Hämta data
>> Kontrollera svaret
[code:python|>>
if svar:
    print(svar[0])
<<]
> Spara resultatet
<]
~~~

| Post i källordning | `level` | `label` | `details` |
| --- | --- | --- | --- |
| 1 | 1 | Hämta data | Tomt |
| 2 | 2 | Kontrollera svaret | Ett Pythonblock |
| 3 | 1 | Spara resultatet | Tomt |

En underpost är en egen post i samma följd. En inbäddad `[ul|>` är
däremot ett fristående block i `details` med egna nivåer. Värden
avgränsar [hela barnblocket](FRI-NASTLING.md) innan den letar efter
fler poster. Därför kan koden själv innehålla `>` och `>>`.

`list` bygger trädet genom att hålla reda på den senaste posten på
varje nivå. Börja på ett och gå högst en nivå djupare åt gången.
Vid export kan nummer och nästlade listor skapas från samma följd.
En gren slutar precis före nästa post på samma eller grundare nivå.
En flytt omfattar hela grenen med alla tillhörande block. Vid nivåbyte
ändras bara markörerna i den aktuella listan. Se [nivåprovet](NASTLADE-BLOCK.md).

### Tabell

~~~text
[element:table|>
  placement:block
  property:syntax:type(string):optional(true)
  [content|>
    [repeat:rows:line(">"):header("^",isHeader)|>
      [repeat:cells|>
        split:"|"
        nextLine:"|":when(syntax,cells)
        body:value:as(inline)
      <]
    <]
  <]
  view:table
<]
~~~

Den yttre upprepningen börjar rader med `>`. `header("^",isHeader)`
tillåter även en första rad med `^` och ger varje rad ett booleskt
värde. Den inre upprepningen börjar med det som är kvar av raden.
`value` är en egen formaterad text i varje cell.

| Källform | Hur nästa cell börjar | Hur vanlig text med ett lodstreck sparas |
| --- | --- | --- |
| `[table\|>` | `split` söker en avgränsare i vanlig text på samma rad. | `A \\| B` |
| `[table:syntax(cells)\|>` | `nextLine` läser en fortsättningsrad med markören först. | `A \| B` |

`when(syntax,cells)` är ett förslag på ett avgränsat val mellan två
skrivsätt. Om egenskapen saknas används den ovillkorliga regeln.
Om den finns måste precis ett namngivet alternativ stämma. Valet
gäller hela förekomsten vid både läsning och skrivning. Okända värden
bevaras i källäge. Inga uttryck, villkor på celltext eller gissningar
utifrån nästa rad behövs.

`split` följer [reglerna för cellgränser](LISTOR-TABELLER.md#a-en-tabellrad-per-källrad).
Be Pipe urskilja vanlig text, skyddade tecken och kompletta element
innan ett lodstreck kan dela två celler. `[code|git log | head|]`
är en enda del. Spara marginaler och avgränsare med källan. I
`nextLine` är en ensam markör en tom cell och en fortsättningsrad
före första tabellraden är fel.

`table` kräver samma antal celler på varje rad. Kolumnkommandot
kontrollerar hela tabellen innan det föreslår en insättning per rad.
En ny kolumn före ”Plats” får rubriken ”Spår” och tomma dataceller.
I den kompakta formen krävs ett extra lodstreck på varje rad.
I den andra formen tillkommer tre fysiska rader i [tidtabellen](exempel/tabell-celler/fore.pipe).
Ett enda ångrasteg ska återställa samtliga tecken.

## B. Skriv ut hur varje plats visas

Behåll `content` från A. Ersätt respektive enradig `view` med en mall.
Här betyder `repeat` att mallen tillämpas en gång per redan inläst
förekomst. Markörerna hör bara till `content`.

~~~text
[view|>
  [list:style(bullet)|>
    [repeat:items:as(item):levelFrom(level)|>
      body:label
      body:details
    <]
  <]
<]
~~~

~~~text
[view|>
  [table|>
    [repeat:rows:as(row):headerFrom(isHeader)|>
      [repeat:cells:as(cell)|>
        body:value
      <]
    <]
  <]
<]
~~~

`as(item)`, `as(row)` och `as(cell)` väljer barnets roll i vyn. Läs
`levelFrom` och `headerFrom` på den aktuella posten respektive raden.
`body:value` avser bara den aktuella cellen. En mall som anger samma
redigerbara plats två gånger i samma förekomst är fel.

**När tjänar vi på fler rader?** [Resepaketet](exempel/deklarationer/upprepning.pipe) har en samling
`stops`, nivån `depth`, texten `place` och blocken `notes`. Med följande
bindningar kan det återanvända listvyn utan att byta namn på sin modell.

~~~text
[view|>
  [list:style(number)|>
    [repeat:stops:as(item):levelFrom(depth)|>
      body:place:as(label)
      body:notes:as(details)
    <]
  <]
<]
~~~

I `content` deklarerar `body:place:as(inline)` innehållets typ. I
`view` binder `body:place:as(label)` den befintliga platsen till rollen
`label`. En ny vy behöver aldrig läsa om källraderna. Enradig `view`
är möjlig när alla namn och typer redan passar rollens kontrakt.

En mall ska gå att kontrollera även med en tom samling. Jämför
deklarerade platsnamn och typer i `content` med mallens bindningar.
Kräv att varje plats går att nå för redigering precis en gång per
förekomst. Att upprepa `body:label` två gånger ger fel även när
listan ännu saknar poster.

## C. Välj en färdig läsare (bortvalt)

En kortare väg är att göra själva källformaten till återanvändbara
läsare. Samma vyer som i A och B fungerar om läsarna ger samma platser.

~~~text
[element:ul|>
  placement:block
  content:outline:marker(">")
  view:list:style(bullet)
<]

[element:table|>
  placement:block
  property:syntax:type(string):optional(true)
  content:grid:row(">"):header("^"):cell("|"):syntaxFrom(syntax)
  view:table
<]
~~~

Detta är lättast att läsa. Priset är att författaren till nästa
radformat kan behöva en ny läsare i kod. I A kan samma `line` och
`repeat` även beskriva en följd av stopp eller ett protokoll med
ett textfält och tillhörande block.

## Vad går att göra deklarativt?

Utgå från **A**. Använd **B** för att visa bindningarna eller för att
koppla andra namn till samma roller. [Redigeringskommandon](SYNTAX.md#redigeringskommandon)
fungerar på rollens platser i båda formerna. Exemplen i A visar
innehåll och vy. `standard.pipe` anger också [semantiska mål](SYNTAX.md#semantiska-mål),
kommandon och åtgärder.

| Ansvar | Vem som utför det |
| --- | --- |
| Välj markörer, innehållsplatser, upprepningar och roller | Elementets deklaration |
| Hitta barnblock, tolka inline, skydda avgränsare och hålla reda på källpositioner | Gemensamma läsare och skrivare |
| Binda varje förekomst till en egen redigerbar plats | `repeat` och `body` i värden |
| Avgöra vilka poster som följer med vid flytt | `target:branch` med `subtree` |
| Hitta motsvarande cell i alla rader | `target:column` med `sameIndex` |
| Kontrollera destinationen i listan eller radbredderna i tabellen | Rollerna `list` och `table` |
| Kontrollera version, tillämpa ändringarna tillsammans, läsa om och ångra | [Värdprogrammet](TILLAGG.md#samma-redigeringskontrakt) |

Använd ett internt id per förekomst under redigeringen. Ett radnummer
ändras vid flytt och två identiska celler är fortfarande två platser.
Spara aldrig dessa id:n i Pipe-filen. Vid en inaktuell redigering ska
värden kontrollera dokumentrevisionen innan den skriver.

### Prov som skiljer förslagen åt

1. Flytta [klädgrenen](exempel/lista/fore.pipe) sist och jämför med
   [facit](exempel/lista/efter.pipe). Försök därefter flytta den
   under ”Mössa”. Hela åtgärden ska stoppas.
2. Gör ”Kontrollera svaret” till ett delsteg. Jämför [före](exempel/nastlat/fore.pipe)
   och [efter](exempel/nastlat/niva.pipe). Ingen kodrad får ändras.
3. Läs [en rad per tur](exempel/tabell/fore.pipe) och
   [en rad per cell](exempel/tabell-celler/fore.pipe). Båda ska ge
   samma rutnät. Ändra tiderna och jämför med respektive facit.
   Gör sedan om [kolumnprovet](LISTOR-TABELLER.md#samma-prov-i-båda-formerna).
4. Byt `items` mot `stops` i innehåll och mål och bind det nya namnet i vyn som i B. Samma
   redigering och export ska fungera. Ett gammalt platsnamn i mallen
   ska ge ett fel i definitionen.

### Kör det avgränsade provet

Kör [provet](exempel/deklarationer/upprepning.test.mjs) från projektets rot.

~~~sh
node --test docs/exempel/deklarationer/upprepning.test.mjs
~~~

Det läser [standardbiblioteket](../standard.pipe) och
[resepaketet](exempel/deklarationer/upprepning.pipe) och jämför
utskrivna mallar med rollernas förval. För att kontrollera
en tom samling får mallen en exempelpost med de deklarerade typerna.
Då kan även en felskriven `body:lable` upptäckas före första posten.
Provet täcker också grenflytten, nivåbytet, omdöpta platser och
insättning före första och inre kolumner. Det jämför rutnäten före och
efter tidsbytet med färdiga exempelfiler. C finns bara på papperet.

Provet använder en liten läsare för just dessa deklarationer.
Barnblocket och kodspannets skyddade intervall är givna i testet.
Fullständig Pipe-tolkning, visuell redigering, ångra och export
återstår att prova i värdprogrammet.
