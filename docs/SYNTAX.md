# Pipe – syntax att pröva för hand

Det här är ett förslag för [återstartsplanen](../PLAN.md). Exemplen beskriver
den tänkta betydelsen. Dagens parser kan ännu inte läsa dem pålitligt.

I [förslaget till första versionen](ELEMENT.md) prövar vi även `b|ord`
och `i|ord` som filsyntax. [Sju skrivprov med facit](SKRIVPROV.md)
visar vilka ändringar den visuella redigeraren då behöver klara.
[standard.pipe](../standard.pipe) beskriver tolv element med Pipes egna
[deklarationer och vymallar](#elementdefinitioner-och-vymallar).
`ul`, `ol` och `table` använder [namngivna platser och upprepning](#namngivna-platser-och-upprepning).
Element kan erbjuda [redigeringskommandon](#redigeringskommandon)
för de platser som är aktiva i vyn.

## Hur mycket syntax behöver en läsare se?

Läs först [hela utflykten](exempel/grund.pipe) i ren text. Prova sedan
att läsa samma utdrag med fetstil i tre olika skrivsätt. De två första
bygger på former från projektets historia.

**Med explicita element** blir det lätt att se var varje del slutar.

```text
[h1|Kvällstur till fyren]
[p|Vi samlas vid [a url(/karta)|södra kajen] klockan 18.00. Överfarten tar tjugo minuter. Ta med en [b|varm tröja] och en ficklampa.]
```

**Med utkastets kortformer** går det fort att markera ord.

```text
h1|Kvällstur till fyren
p|Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00. Överfarten tar tjugo minuter. Ta med en b|varm_tröja och en ficklampa.
```

**Förslag att börja med.** Låt vanlig text vara stycken. Låt början av
en rad ange en rubrik. Använd hakparenteser när skribenten väljer en
exakt del av en mening.

```text
h1|Kvällstur till fyren

Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00.
Överfarten tar tjugo minuter.
Ta med en [b|varm tröja] och en ficklampa.
```

Det följer grundidén i [syntaxutkastet](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/syntax.pipe).
Till vänster om `|` beskriver man elementet. Till höger står det som
läsaren ser. **En kortform behöver ett självklart slut.** För en rubrik
är det radslutet. För fetstil väljer författaren själv var spannet slutar.

## Block med egna gränser

**Antalet pilar styr hur Pipe hittar slutet.** En pil tillåter nästling.
Två eller fler låter elementet ta emot hela innehållet ordagrant.
Samma regel gäller för alla namn, även när ett tillägg saknas.

| Öppning | Avslutning | Vad Pipe letar efter i blocket |
| --- | --- | --- |
| `[namn\|>` | `<]` | Nya block och slutet på det senast öppnade blocket |
| `[namn\|>>` | `<<]` | Bara den egna slutraden |
| `[namn\|>>>` | `<<<]` | Bara den egna slutraden, så att `<<]` kan ingå i innehållet |

```text
[ol|>
> Läs första turen
[code:js|>>
turer[0]
<<]
> Kontrollera avgångstiden
<]
```

Här stänger `<<]` kodblocket och `<]` listan. Två nästlade listor
använder båda en pil. Djupet påverkar aldrig antalet pilar.
Öppning och avslutning står på egna rader även för ett tomt block.

1. Läs en enda `[`, elementnamnet, eventuella egenskaper, `|` och en
   eller flera `>` direkt följda av ett radslut. Läs klart citerade
   värden först. I `[code|> fil.txt|]` hör `>` till koden i löptexten.
2. Indrag är frivilligt. Hoppa över inledande mellanslag och tabbar
   bara när gränserna känns igen. Spara alla tecken. Inget indrag
   räknas bort från en innehållsrad.
3. I ett strukturerat block (`|>`) öppnar varje ny blockdeklaration
   ett barn. `<]` stänger det innersta öppna blocket i detta läge.
   I ett ordagrant block (`|>>` eller längre) är även öppningar och
   andra blockslut data. Slutraden ska efter eventuellt indrag ha
   ett `<` för varje `>` i öppningen och därefter en enda `]`.
   Inga tecken får följa efter `]` på raden. Den kan sluta vid filslut.
4. Radslutet efter öppningen och det närmast före avslutningen hör
   till ramen. Intilliggande öppnings- och avslutningsrader ger tomt
   innehåll. En extra tomrad efter en innehållsrad bevarar ett
   avslutande radslut i innehållet.
5. Kontrollera sedan vilka former och barn elementet tillåter. `raw`
   och `code` kräver minst två pilar i blockform. `[code|>` läses
   alltså strukturerat och markeras som fel. Bevara ett okänt block
   exakt. Vid en saknad eller oväntad avslutare, visa felet och
   bevara den osäkra delen i källäge. Gissa aldrig en gräns.

Se [fler exempel på block](FLERRADIGT.md) och [fri nästling med okända
tillägg](FRI-NASTLING.md). I [listor och tabeller](LISTOR-TABELLER.md)
provar vi `>` för poster och tabellrader samt `:syntax(cells)` som
ett uttryckligt val för en cell per källrad.

## Dokumenthuvud

`syntax` är standardegenskap för `pipe`. En fil kan börja med
`[pipe:1.0]` på egen rad. När filen har metadata, beroenden eller
lokala definitioner använder vi ett vanligt strukturerat block.

```text
[pipe:1.0|>
  title:"Resan till fyren"
  author:"Sebastian Öberg"

  use:"bazer/resor":version("1.3.2"):as(resa)
  use:"bazer/info":version("2.0.0"):as(info)
<]

h1|Resan till fyren
```

### Hur läsaren väljer språkversion

1. Känn igen högst ett huvud på första fysiska raden efter en eventuell
   UTF-8-signatur. Inledande mellanslag och tabbar är tillåtna.
   `[pipe:1.0|>`, `[pipe:"1.0"|>` och `[pipe:syntax("1.0")|>` anger
   samma version. `[pipe:1.0:syntax("1.0")|>` anger den två gånger
   och är fel. Ett huvud måste ange versionen.
2. Läs denna första rad med en liten stabil grammatik som känner till
   `pipe.syntax` redan innan standardbiblioteket är tillgängligt.
   Versionsvärdet har formen `huvudversion.delversion`, med siffror i
   båda delarna. Bevara stavningen. `1.10` och `1.1` är skilda versioner.
3. Välj syntax innan resten av huvudet läses. Vid okänd version eller
   ett trasigt versionsfält, bevara filen i källäge utan att läsa in
   tillägg. En rad som liknar ett huvud senare i filen får aldrig byta
   syntax. För filer helt utan huvud provar vi en fast grundversion
   så att en ny editor inte ändrar deras betydelse. `1.0` är ett
   exempelnummer för det här försöket.
4. Läs huvudets deklarationer, kontrollera definitioner och beroenden
   och använd sedan det färdiga registret för dokumentet. Själva
   huvudet syns i dokumentets inställningar. `title` skapar ingen
   automatisk rubrik i brödtexten.

En uppgradering är en separat åtgärd. Läs med den gamla grammatiken,
visa diffen och läs den föreslagna filen med den nya. Jämför innehåll
och struktur innan ändringen godkänns. Vanligt sparande behåller versionen.

### En deklaration per rad

I ett sammanhang där Pipe väntar sig deklarationer får en hel rad
utan eget innehåll skrivas utan yttre hakparenteser. `title:"Resan"`
och `[title:"Resan"]` är likvärdiga. `title` och `author` tar var sitt
textvärde. `use` kan upprepas för flera paket. Regeln används i `pipe`,
`element`, `content`, `view`, `repeat`, `editor` och `command` samt i
roller som innehåller deklarationer. Den gäller även `body` i en mall. I ett vanligt stycke
är `title:"Resan"` vanlig text.

- Läs hela raden med samma regler för namn, egenskaper och citerade
  värden som i hakparenteser. `title:"Tid: 18.00 | Kaj [A]"` har ett
  enda värde. Tillåt tomrader. Två deklarationer på samma rad, ett öppet
  citattecken eller en okänd deklaration markeras och bevaras.
- Behåll alltid öppningen `[namn|>` och slutraden `<]` för nästlade
  block. `element:varning|>` utan `[` öppnar inget block. Då behöver
  [blockläsaren](#block-med-egna-gränser) inga nya regler för nästling.
- Skriv nya deklarationer utan hakparenteser och med två mellanslag
  per nivå i dokumentation, verktyg och editor. Indrag visar struktur
  för läsaren. Gränserna avgör tillhörigheten. Vid vanlig redigering
  bevaras befintliga indrag, hakparenteser, tomrader och radslut.
  Ordagrant innehåll får aldrig något automatiskt prefix.

### Använda paket

`use` gör ett pakets element tillgängliga under ett lokalt namn.
Paketnamnet är standardegenskap. I exemplet ovan avser `resa.tur`
elementet `tur` i `bazer/resor`. Aliaset i `as` måste vara unikt i
dokumentet. Ett paket kan också ligga intill dokumentet.

```text
use:"bazer/info":version("2.0.0"):path("./info.pipe"):as(info)
```

Lös `path` relativt filen som innehåller deklarationen, inom projektets
tillåtna sökvägar. Utan `path` söker värden bland tillgängliga paket.
Kontrollera paketets namn och angiven exakt version även för lokala
filer. Saknas en matchning bevaras berörda element som okänd källa.
Övriga delar kan fortfarande redigeras. Ingen deklaration får på egen
hand installera paket eller starta kod. `use` infogar ingen dokumenttext.

## Elementdefinitioner och vymallar

Vi kombinerar deklarationer för egenskaper och innehåll (B) med
valfria mallar för presentationen (C). Skriv en lokal definition i
dokumenthuvudet eller exportera den från ett paket. Här är hela
[exempelpaketet](exempel/deklarationer/info.pipe).

```text
[pipe:1.0|>
  package:"bazer/info":version("2.0.0")

  [element:varning|>
    placement:block
    content:blocks
    property:title:type(string):optional(true):default(true)
    view:callout:tone(warning):headingFrom(title)
  <]
<]
```

`property:title` deklarerar en rubrik. `optional(true)` låter den
utelämnas och `default(true)` låter oss ange den utan att skriva ut
egenskapsnamnet. `view` väljer en roll som redigeraren och olika
exportmål kan tolka. `tone(warning)` är ett fast värde i definitionen.
`headingFrom(title)` binder rutans rubrik till den egna egenskapen
`title`. Namnet före `From` anger vad värdet betyder i vyn.

En enkel vy får automatiskt de innehållsplatser som rollen förväntar
sig. För varningen är det en underförstådd `body`.
Här är samma vy med alla redigerbara platser utskrivna.

```text
[view|>
  [callout:tone(warning)|>
    field:title
    body
  <]
<]
```

I `callout` är det valfria fältet före `body` rutans rubrik.
`field:title` och `headingFrom(title)` ger därmed samma bindning.
Välj en av formerna. `body` återanvänder innehållet enligt `content`.
Ett element med `content:empty` saknar `body`. Se
[vymallarnas tre byggstenar](VYMALLAR.md#tre-byggstenar).

```text
[info.varning:"Viktigt"|>
Ta med en [b|ficklampa].
<]
```

Ändra rubriken i rutan. Bara `Viktigt` ska ersättas i dokumentet.
Mallen, huvudets `title` och fetstilen i texten lämnas orörda.
Jämför [före](exempel/deklarationer/fore.pipe) och
[efter](exempel/deklarationer/efter.pipe). I en lokal definition
utan `package` prövar vi det reserverade prefixet `local`, exempelvis
`local.varning`. Läs mer om [standardbiblioteket](ELEMENT.md#deklarationer-i-standardbiblioteket)
och [paketens ansvar](TILLAGG.md#deklarativa-paket).

## Namngivna platser och upprepning

Vi kombinerar [A och B](UPPREPNING.md). `content` beskriver hur
innehållet delas upp i namngivna platser. `view` kan använda rollens
förval eller binda platserna uttryckligen. Välj en vy per element.
Upprepningen påverkar aldrig hur Pipe hittar ett blocks yttre gränser.

### Listor

```text
[element:ul|>
  placement:block
  [content|>
    [repeat:items:line(">"):depth(level)|>
      body:label:as(inline)
      body:details:as(blocks)
    <]
  <]
  target:branch:subtree(items,level)
  view:list:style(bullet)
  [command:addChild|>
    input:text:type(string):label("Posttext")
    run:insertItem:at(lastChild):textFrom(text)
  <]
  [editor|>
    action:splitItem:in(label):key(Enter):label("Dela post")
    action:indentBranch:in(label):key(Tab):label("Gör till underpost")
    action:outdentBranch:in(label):key("Shift+Tab"):label("Flytta upp en nivå")
    action:addChild:in(label):label("Lägg till underpost")
  <]
<]
```

`repeat:items` skapar en ordnad följd. Varje post äger sin nivå
`level`, sin formaterade text `label` och sina eventuella barnblock
`details`. `line(">")` börjar en post. `depth(level)` räknar
sammanhängande markörer före ett mellanslag. Första nivån är ett.
Gå högst ett steg djupare åt gången. `> > 10 kg` har nivå ett.
Ett avgränsat barnblock hör till senaste posten. Utan en sådan post
är blocket felplacerat. Markörer inuti barnet påverkar aldrig listan.

`ol` har samma innehåll, mål och kommandon med `view:list:style(number)`. I `ul` kan
enradsformen ovan ersättas med följande mall med samma betydelse.

```text
[view|>
  [list:style(bullet)|>
    [repeat:items:as(item):levelFrom(level)|>
      body:label
      body:details
    <]
  <]
<]
```

I en vy går `repeat` igenom befintliga poster i källordning.
Slå upp `level`, `label` och `details` på den aktuella posten.
Rollen `list` bygger trädet från nivåerna. En gren som flyttas omfattar
posten och allt fram till nästa post på samma eller grundare nivå,
eller till listans slut. Vid nivåbyte ändras bara postmarkörerna i
grenen. Se [exemplet med kod](NASTLADE-BLOCK.md).

### Tabeller

```text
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
  target:column:sameIndex(rows,cells)
  [view|>
    [table|>
      [repeat:rows:as(row):headerFrom(isHeader)|>
        [repeat:cells:as(cell)|>
          body:value
        <]
      <]
    <]
  <]
  [command:insertEmptyColumn|>
    run:insertColumn:side(before)
  <]
  [command:insertNamedColumn|>
    input:title:type(string):label("Kolumnrubrik")
    run:insertColumn:side(before):headingFrom(title)
  <]
  [editor|>
    action:nextCell:in(cell):key(Tab):label("Nästa cell")
    action:previousCell:in(cell):key("Shift+Tab"):label("Föregående cell")
    action:insertEmptyColumn:in(cell):label("Infoga tom kolumn före")
    action:insertNamedColumn:in(cell):label("Infoga namngiven kolumn före")
  <]
<]
```

`repeat:rows` läser datarader med `>` och högst en första rubrikrad
med `^`. `isHeader` är ett booleskt värde per rad. Varje rad har
en egen samling `cells` och varje cell en egen `value`. Den utskrivna
vyn i standardbiblioteket är likvärdig med `view:table`.

- `[table|>` använder `split`. Dela vid oskyddade `|` på översta
  nivån med mellanslag eller innehållsgräns på båda sidor.
  Bevara kompletta element, skyddade tecken och marginaler.
- `[table:syntax(cells)|>` väljer `nextLine`. Första cellen börjar
  på tabellradens öppningsrad. Varje följande cell börjar på en
  egen rad med `|`. En ensam markör ger en tom cell.
- `when(syntax,cells)` väljer skrivsätt utifrån en namngiven egenskap
  på elementet. Saknas egenskapen gäller den ovillkorliga regeln.
  Annars ska exakt ett alternativ matcha. Bevara ett okänt skrivsätt
  i källäge. Använd samma regel för läsning och skrivning.

En tom cell har en redigerbar plats. En saknad cell ger fel antal
kolumner. Kontrollera alla rader före en kolumnändring och spara
ändringen som ett enda ångrasteg. [Båda skrivsätten](LISTOR-TABELLER.md#samma-prov-i-båda-formerna)
ska ge samma rutnät och kommandon.

### Kontrollera platserna

Ett enkelt `content:inline` ger en enda `body`. I ett `content`-block
anger `body:namn:as(typ)` en plats per förekomst. I vyn återanvänder
`body:namn` den platsen. `body:place:as(label)` binder till exempel
[resepaketets](exempel/deklarationer/upprepning.pipe) plats `place`
till listpostens `label`. `as(item)` på `repeat` väljer barnets roll.

Kontrollera namn, typer och bindningar i definitionen även för tomma
samlingar. Varje redigerbar innehållsplats ska användas exakt en gång
per förekomst. Enradig `view` kräver att namn och typer redan passar
rollens förval. Ett fel i mallen får aldrig skriva om dokumentet.

## Semantiska mål

Vi har valt [B, en namngiven relation](SEMANTISKA-MAL.md#b-ge-en-relation-ett-lokalt-namn).
`target` står i elementet bredvid `content` och `view`. Det anger
vilka förekomster som hör ihop vid en redigering. Namnet är lokalt
och unikt inom elementet. Ange en relation per mål. Argumenten
hämtar namn från `content`, även när vyn använder andra namn.

| Deklaration | Urval från den aktiva förekomsten |
| --- | --- |
| `target:branch:subtree(items,level)` | Ta posten i `items` och alla direkt följande poster vars `level` är större än startpostens. Stanna vid första post på samma eller grundare nivå. Varje post tar med sina barnblock. |
| `target:column:sameIndex(rows,cells)` | Hitta cellens position inom dess egen rad. Ta cellen på samma position i varje rad i `rows`, inklusive eventuell rubrikrad. En tom cell räknas. Saknas en träff misslyckas hela urvalet. |

I [resepaketet](exempel/deklarationer/upprepning.pipe) heter samlingen
`stops` och nivåfältet `depth`. Med `target:branch:subtree(stops,depth)`
får listrollen samma `branch` som i `ul` och `ol`.

Kontrollera bindningarna när paketet läses, även utan data. `subtree`
kräver en upprepning och dess deklarerade nivåfält. `sameIndex` kräver
en yttre upprepning med en inre upprepning. En rolloperation som kräver
ett mål ska kunna lita på att relationen avser samma platser som vyn.
Rapportera saknade, dubbla eller felbundna mål i definitionen.

Utgå från en entydig förekomst i en viss dokumentrevision och använd
modellens källordning. Två likadana texter är fortfarande två platser.
Rollen kontrollerar sedan hela ändringen. En tabell kan till exempel
ha en komplett första kolumn men olika långa rader. Då går det att
välja kolumnen men en flytt ska nekas. Se [läsproven](SEMANTISKA-MAL.md#två-läsprov).

## Redigeringskommandon

Vi kombinerar [A och B för kommandon](KOMMANDON.md). I en
elementdefinition får ett valfritt `editor` erbjuda åtgärder. Varje
`action` väljer en operation som rollen redan stöder eller ett lokalt
`command` med egna argument. Samma kommando ska fungera från en meny,
en knapp och en tangent. Åtgärder körs bara på användarens initiativ.

### A. Erbjud en åtgärd i vyn

```text
[editor|>
  action:unwrap:label("Ta bort länken")
<]
```

- Namnet efter `action:` är målet. `label` anger texten i gränssnittet.
  Utan `in` gäller åtgärden den aktiva elementförekomsten. `unwrap`
  tar bort länkens ram och behåller den formaterade texten.
  `unset:property(language)` tar bort kodens valfria språkuppgift.
- `in(label)` begränsar en åtgärd till listpostens text. Namnet avser
  platsen i rollen, även om källan kallar den `place`. `in(cell)` gäller
  en aktiv cell. Ett barnblock som kod i `details` har en egen yta.
  En tangent där får aldrig dela eller flytta den omgivande posten.
- `key` föreslår ett lokalt kortkommando. Användarens tangentval har
  företräde. För en otillgänglig åtgärd behåller tangenten sitt vanliga
  beteende. Två bindningar som konkurrerar i samma läge är ett fel.

I [listorna](#listor) delar Enter posten vid markören. Den första
delen behåller barn och detaljer. Den andra blir ett syskon efter
hela grenen. Tab flyttar grenen under föregående syskon och Skift+Tab
flyttar den upp en nivå. I [tabellen](#tabeller) används samma
tangenter för nästa respektive föregående cell. Vid yttergränsen
kan fokus lämna tabellen utan att dokumentet ändras.

### B. Ge en operation ett namn och argument

```text
[command:insertNamedColumn|>
  input:title:type(string):label("Kolumnrubrik")
  run:insertColumn:side(before):headingFrom(title)
<]
```

`command` står bredvid `view` och `editor`. Ett element får deklarera
flera kommandon. Varje kommando har ett unikt namn, noll eller flera
`input` följda av **exakt en** `run`. `run` får bara anropa en
operation som värden erbjuder för rollen. Lokala kommandon får inte
anropa varandra eller skugga rollens operationer.

`input:title` begär ett strängvärde som bara finns under anropet.
`headingFrom(title)` hämtar argumentet därifrån. `heading("Spår")`
är motsvarande fasta värde. Ange varje argument en gång. Kontrollera
namn, typer, obligatoriska argument och tillåtna platser när paketet
läses. Ett värde från användaren behandlas som data och skrivaren
skyddar eventuella Pipe-tecken.

`insertNamedColumn` infogar en kolumn före den aktiva kolumnen i
samtliga rader. Bara rubrikraden får texten. Om rubrikrad saknas är
kommandot otillgängligt. `insertEmptyColumn` fungerar även då.
`addChild` gör en ny post till sista barn under den aktiva posten.
Den tidigare grenen och alla barnblock ska behålla sitt innehåll.

Kontrollera markeringen, dokumentrevisionen och strukturen innan
ändringen tillämpas. Avbryt, inaktuellt mål eller fel lämnar dokumentet
orört. Läs om resultatet och spara hela åtgärden som ett ångrasteg
enligt [redigeringskontraktet](TILLAGG.md#samma-redigeringskontrakt).
I paketet behåller vi de korta rolloperationerna. Internt prövar vi
[fyra verb](OPERATIONER.md) med de namngivna målen. `insertItem` med
`lastChild` infogar efter hela `branch`. `insertColumn` med `before`
infogar före varje cell i `column`. Generella `run`-rader och
kommandokedjor ingår inte i paketsyntaxen.

## Åtta områden att pröva

### 1. Radindelning och stycken

En enkel radbrytning mellan två textrader i samma stycke motsvarar ett
vanligt mellanslag. En eller flera tomrader skiljer stycken. En rubrik
börjar och avslutar sitt eget block även utan omgivande tomrader.
En mening per rad är en skrivvana, aldrig ett krav. Redigeraren ska inte
försöka hitta meningsslut vid förkortningar eller klockslag.

```text
Färjan går kl. 18.30.
Kom i god tid.

Södra kajen[n]Brygga 4
```

I den visuella vyn är de två första meningarna ett stycke. Det andra
stycket har en synlig radbrytning före ”Brygga 4”. **Enter** skapar
ett nytt stycke och **Skift+Enter** infogar `[n]`. Automatisk radbrytning
när fönstret blir smalare gör ingenting med filen. En visuell delning vid
en befintlig mjuk radbrytning lägger bara till det radslut som saknas.

En skribent som arbetar helt visuellt behöver också kunna styra diffen.
Prova ett kommando ”Dela källraden här” som ersätter ett vanligt mellanslag
med ett radslut. Visa brytpunkterna på begäran och låt samma kommando
sammanfoga raderna igen. Läsaren ser exakt samma stycke före och efter.
När ett nytt stycke saknar sådana brytpunkter kan det skrivas på en rad.

Ett avsiktligt tomt stycke kan skrivas `[p|]`. På så sätt går det att skilja
två tryck på Enter från extra luft i källfilen. En tom fil ska förbli tom
när redigeraren visar en tom rad för markören.

### 2. Rubriker som kan flyttas

Skriv `h1|` till `h6|` först på raden. `[h2|Vid hård vind]` på en egen
rad är den fulla formen. Den visuella redigeraren skapar `h2|Vid hård vind`
för en ny rubrik och behåller den befintliga formen när den ändrar en gammal.

```diff
-[h2|Vid hård vind]
+[h3|Vid hård vind]
```

[Det äldre standardutkastet](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/standard.pipe)
har relativa nivåer som `h+`. Då kan en infogad rubrik ändra nivån på en
orörd rubrik längre ned. Låt i stället ”öka rubriknivån” vara ett kommando
som skriver ut resultatet på de rubriker användaren valt.

### 3. Markera precis de tecken som avses

```text
Ta med en [b|varm tröja], gärna av ull.
Filnamnet är varm_tröja.txt.
```

Kommat ligger utanför markeringen. Understreck är vanliga tecken.
I utkastets `b|varm_tröja` behöver läsaren känna till regeln för ord,
skiljetecken och understreck. I `[b|varm tröja]` räcker det att flytta
den avslutande hakparentesen för att även markera kommat. I alternativet
med bara hakparenteser är `b|varm_tröja` vanlig text. I försöket med
`shorthand:word` i [standard.pipe](../standard.pipe) blir `varm_tröja`
ett enda fetstilt ord enligt [ordregeln](ELEMENT.md#kortformen-för-ett-ord).

Samma tecken kan ha flera format. Om ”varm tröja” redan är fet och
användaren kursiverar ”tröja och” blir ett möjligt resultat följande.

```diff
-Ta med en [b|varm tröja] och en ficklampa.
+Ta med en [b|varm [i|tröja]][i| och] en ficklampa.
```

Den avsedda visningen är

> Ta med en **varm** ***tröja*** *och* en ficklampa.

Redigeraren får dela upp markeringen i giltiga delar. Om den
går över en styckegräns bildas ett spann i varje stycke. Inom samma stycke
får ett spann korsa en mjuk radbrytning utan att den tas bort. Pröva
särskilt hur lätt resultatet är att ändra för hand efteråt.

### 4. Egenskaper och länkar

`url` är **standardegenskap för `a`**. Följande rader visar samma
klickbara text ”nästa tur” och har samma mål.

```text
Se [a:url("/turer(2)")|nästa tur] för tider.
Se [a:"/turer(2)"|nästa tur] för tider.
```

I den andra raden har skribenten utelämnat `url` och parenteserna.
Kolonet står kvar. Adressen är fortfarande obligatorisk. `[a|nästa tur]`
saknar mål, även om länktexten råkar se ut som en adress.

#### När får namnet utelämnas?

- Varje element får utse högst en standardegenskap. Elementets definition
  avgör vad ett namnlöst värde betyder. `a` har `url`, `code` har
  `language` och dokumenthuvudets `pipe` har `syntax`.
- Ett enda namnlöst värde får stå först, direkt efter elementnamnet och
  eventuell storlek, med `:` som inledning. Övriga egenskaper måste
  anges med namn. Flera argument till samma egenskap kräver den fulla
  formen `:namn(värde1, värde2)`.
- Varje egenskap får anges en gång. `[a:"/karta":url("/hamn")|Karta]`
  anger `url` två gånger. Markera felet och behåll källtexten. Det finns
  inget säkert sätt att välja adress åt skribenten.

En enkel identifierare får skrivas utan citattecken. Prova bokstav eller
understreck först, sedan bokstäver, siffror, understreck eller bindestreck.
`[a:karta|Karta]` och `[a:url("karta")|Karta]` har båda det relativa målet
`karta`. Ett inledande snedstreck ändrar målet och kräver citattecken,
som i `[a:"/karta"|Karta]`. Samma regler gäller för namngivna värden.

Vi prövar också ociterade värden med en eller flera siffergrupper
åtskilda av punkt, exempelvis `1`, `1.0` och `1.3.2`. Varje grupp
måste innehålla minst en siffra (0–9). Läs värdet som text tills
egenskapens typ är känd. Då kan `size:range(1,6)` ange två heltal
och `pipe:1.10` behålla sitt versionsnummer utan avrundning.

Inuti citattecknen hör kommatecken, parenteser, kolon, hakparenteser
och lodstreck till värdet. `\"` står för ett citattecken och `\\` för
ett omvänt snedstreck. Länktexten börjar efter deklarationens `|` och
får innehålla formatering. En länk får aldrig innehålla en annan länk.
Hakparenteserna runt `a` krävs även när man utelämnar `url`.

#### Vad ändras i filen?

Byt mål i länkdialogen på båda raderna. Det enda som behöver ändras är
siffran i respektive adress.

```diff
-Se [a:url("/turer(2)")|nästa tur] för tider.
+Se [a:url("/turer(3)")|nästa tur] för tider.
-Se [a:"/turer(2)"|nästa tur] för tider.
+Se [a:"/turer(3)"|nästa tur] för tider.
```

Behåll befintliga citattecken. Lägg till dem om det nya värdet kräver
det. Prova själv i [skrivprov 5](SKRIVPROV.md#5-länkar) och jämför med
[reglerna för redigeraren](ELEMENT.md#standardegenskaper).

Om långa adresser stör läsningen är [utkastets referenser](spec.pipe#L57-L67)
nästa sak att utforska. Ett namngivet mål bör överleva att rubriktexten
ändras. Dubbla mål behöver en synlig varning.

### 5. Vanlig text med specialtecken

```text
Kör git log | head och kontrollera A|B.
Filnamnet är rapport_2026.txt och rabatten är 20 %.
Skriv \[b|exempel\] för att visa syntaxen.
h1\|Detta ska synas som text.
```

Ett ensamt lodstreck är text. I en elementdeklaration skiljer det
deklarationen från innehållet. I `raw` och `code` i löptext ingår det
också i [avslutningen](#8-ordagrann-text-och-kod).
I löptext kan `\[`, `\]`, `\|` och `\\` användas för bokstavliga tecken.
Ett omvänt snedstreck framför andra tecken bevaras, exempelvis i `C:\Temp`.
En vanlig hänvisning som `[12]` ska gå att skriva direkt.

Skriver någon `[b|exempel]` som synlig text i den visuella vyn ska
redigeraren skydda tecknen åt användaren. En inklistrad textrad som börjar
med `h1|` ska förbli text när filen öppnas igen. Att klistra in Pipe-kod
som formaterat innehåll kräver ett medvetet val.

### 6. Mellanslag med betydelse

Bevara vanliga mellanslag, även när de är flera. Låt `[_]` stå för ett
fast mellanslag, som i `12[_]m/s`. Det ska gå att infoga och ta bort via den
visuella vyn. Låt ”Visa osynliga tecken” visa skillnaden.
Pröva även hur kopierad text med ett faktiskt U+00A0 bevaras.

I den [gamla artikeln](https://github.com/bazer/pipe/blob/a2161eaaeecf109032cb0fffb265c9e3c182c3fb/tests/testfiles/markup.pipe)
förekommer `[_]` 301 gånger. Den längsta raden är 1 853 tecken.
Använd den som prov på vad som händer när en skrivare producerar tätare
text än en människa själv skulle välja. Vid import måste vi kunna
granska vilka mellanslag författaren verkligen avsåg att hålla ihop.

### 7. Ofärdig text och okända element

```text
Ta med [b|varm tröja

Vi åker hem klockan 22.00.
```

Det saknade `]` ska ge en markering i första stycket. I nästa stycke
ska det fortfarande gå att ändra tiden. En okänd konstruktion som
`[väder|vind]` bevaras exakt och visas som okänd. Detsamma gäller okända
egenskaper. Ett skyddat område är ett sätt att rädda data i en främmande
eller trasig fil. Det räcker aldrig för att en giltig Pipe-funktion ska
räknas som visuellt implementerad.

### 8. Ordagrann text och kod

`raw` visar text med omgivningens typografi. `code` visar samma tecken
som kod. Jämför de tre användningarna i en handledning.

```text
Skriv [raw|[b|hej]|] i källtexten.
Kodexemplet är [code:pipe|[b|hej]|].
Resultatet blir [b|hej].
```

De två första raderna visar de sju tecknen `[b|hej]`. Bara den sista
visar ordet **hej** i fetstil. Mellan avgränsarna i `raw` och `code`
är även `\`, `%`, `[_]`, `[n]` och ensamma lodstreck vanliga tecken.
Inga escape-sekvenser eller underelement tolkas där.

`[code:js|items[0]|]` och `[code:language("js")|items[0]|]` anger
samma språk. Utan språk fungerar `[code|items[0]|]` lika bra. Språket
kan styra färgläggningen. Det påverkar aldrig var innehållet tar slut.

#### I en mening eller i ett eget block

I löptext börjar innehållet direkt efter `|` och slutar vid första
`|]` på samma källrad för en enkel ram. Som egna block använder `raw`
och `code` [ordagrann läsning](#block-med-egna-gränser) med minst
två pilar, normalt `|>>` och `<<]`.

```text
Använd [code|items[0]|] för första posten.

[code:js|>>
const first = items[0];
<<]

[raw|>>
    Södra kajen
    Brygga 4
<<]
```

En ensam kodrad mellan avgränsarna är fortfarande ett block.
`[code|items[0]|]` på en enda källrad är kod i ett stycke.
Det är placeringen av avgränsarna som gör skillnaden.

Bevara innehållets radslut, indrag, tabbar och blankrader exakt.
Ta aldrig bort gemensamt indrag.

#### När avslutaren ingår i texten

**I löptext** ökar man antalet hakparenteser i båda ändar tills
avslutaren är ledig. Nästa `]` kan tillhöra ett omgivande element.

**I ett ordagrant block** ökar man i stället antalet pilar i båda
ändar. Behåll en hakparentes i varje ände. Öka bara när en hel
innehållsrad efter eventuellt indrag skulle stänga blocket.

```text
Ett tomt stycke skrivs [[code:pipe|[p|]|]].
Ett lodstreck skrivs [raw|||].

[code:pipe|>>>
[code:js|>>
const example = "<<]";
<<]
<<<]
```

Här kräver den ensamma raden `<<]` tre pilar runt Pipe-exemplet.
`<<]` mitt i strängen och en ensam rad `<]` ryms i ett block med
två pilar. Behåll en längre ram när innehållet ändras igen.

Se [skrivprov 6](SKRIVPROV.md#6-ordagrann-text) och
[skrivprov 7](SKRIVPROV.md#7-kod) för redigering och ångra.

## Två fler skrivprov

**Mötesprotokoll.** Flytta beslutet till ett annat avsnitt, byt ansvarig
och markera bara datumet. Kontrollera att anmärkningen står kvar på samma
plats och att andra rubriker har samma nivå som förut.

```text
h1|Styrelsemöte

h2|Beslut
Vi öppnar bryggan den 15 maj.
Maja beställer skyltarna.

h2|Anmärkning
Belysningen behöver ses över.
```

**Pipes egen handledning.** Öppna den i visuell vy och lägg till ett
exempel på kursiv stil. Kontrollera att läsaren även efter omladdning
ser hakparenteserna i exemplet och fetstilen i resultatet.

```text
h1|Markera en fras

Skriv \[b|varm tröja\] i källtexten.
I den visuella vyn ser du [b|varm tröja].
```

Jämför med `Skriv [code:pipe|[b|varm tröja]|] i källtexten.`
Vilken version är lättast att kopiera från filen och använda direkt?

## Vad vi behöver avgöra efter proven

- Kan en läsare utan instruktioner förutse skillnaden mellan ny källrad,
  nytt stycke och `[n]`? Blir det lätt att lägga till en mening i båda lägena?
- Var börjar uttrycken skymma innehållet? Jämför särskilt korta länkar,
  långa webbadresser och överlappande formatering.
- Går det att hålla samma regler för en teknisk artikel och ett vanligt
  brev? Prova att skriva ett skalexempel, en sökväg och en lista.

[Grammatikskisserna](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/grammar.pipe)
innehåller flera konkurrerande list- och tabellformer. Jämför med
[skrivproven för block](SKRIVPROV.md#fortsatta-prov-med-block).
Kommentarer, automatisk innehållsförteckning och inkludering
av andra filer behöver också egna regler för vad användaren ser och faktiskt
ändrar innan de tas in i språket.
