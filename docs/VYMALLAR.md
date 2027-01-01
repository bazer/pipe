# Vymallar för redigering och export

Försök för [steg 1](../PLAN.md#1-bestäm-språket-genom-att-skriva).
Vi prövar [en rad per vy](SYNTAX.md#elementdefinitioner-och-vymallar)
i standardbiblioteket och ett separat paket. `editor` med `action` och
[enstegskommandon](SYNTAX.md#redigeringskommandon) ingår i förslaget.
`control`, `output` och TypeScript-gränssnitten är fortfarande skisser.

## Tre byggstenar

| Byggsten | Vad den gör | Exempel |
| --- | --- | --- |
| `view` | Ger elementet en roll som varje mål kan presentera på sitt sätt. | `view:strong` väljer fetstil. |
| `field` | Kopplar en plats i vyn till ett värde på just den här förekomsten. | `targetFrom(url)` binder länkens mål till `url`. |
| `body` | Återanvänder elementets innehåll på en enda plats. | I länken går det att ändra ett ord med fetstil. |

Det finns alltså två sorters redigerbara platser. En egenskap som
`url` kan ändras som ett värde. `body` måste däremot kunna behålla
exempelvis nästlad fetstil, källgränser och markering. Ett fast argument
som `tone(warning)` tillhör definitionen och får inget redigeringsfält.

Återanvänd de fyra sätt att hantera innehåll som `content` redan anger.
`placement` talar om var förekomsten står. Varken mallen eller namnet
på elementet behöver ge redigeraren samma information en gång till.

| `content` | Hur `body` fungerar | Exempel |
| --- | --- | --- |
| `inline` | Formaterad text. Ett block erbjuder en egen textrad eller ett stycke. I löptext delar spannet markör med omgivningen. | `p h b i a` |
| `blocks` | En följd av block med egna vyer. | `info.varning` |
| `literal` | En enda ordagrann text. Placeringen avgör om den kan innehålla radslut. | `raw code` |
| `empty` | Ingen `body`. Flytta förbi eller radera hela förekomsten i ett steg. | `n _` |

## Tio element

Det första provet omfattar nio av de tolv elementen i
[standard.pipe](../standard.pipe) och varningen i
[info.pipe](exempel/deklarationer/info.pipe). För `ul`, `ol` och
`table` tillkommer [upprepning](UPPREPNING.md).

| Element | Hela vydeklarationen | Vad rollen tillför |
| --- | --- | --- |
| `p` | `view:paragraph` | Stycke |
| `h` | `view:heading:levelFrom(size)` | Rubrik med nivåväljare för intervallet 1–6 |
| `b` | `view:strong` | Fetstil på markerade tecken |
| `i` | `view:emphasis` | Kursiv på markerade tecken |
| `a` | `view:link:targetFrom(url)` | Länkmål som går att redigera separat |
| `n` | `view:lineBreak` | Synligt radbyte |
| `_` | `view:nonBreakingSpace` | Fast mellanslag |
| `raw` | `view:text` | Text med omgivningens typografi |
| `code` | `view:code:languageFrom(language)` | Kod med valfri språkangivelse |
| `info.varning` | `view:callout:tone(warning):headingFrom(title)` | En ruta med fast ton och valfri rubrik |

**De tio exemplen använder tio roller.** Ett nytt mål måste
exempelvis veta skillnaden mellan ett radbyte och ett fast mellanslag.
Att kalla båda `symbol` och lägga skillnaden i en egenskap flyttar
bara samma beslut. Ett mål kan däremot återanvända regeln för `link`
för alla paket som väljer rollen, även om källegenskapen heter `href`.

Prova en andra ruta i samma paket. Den får samma redigering och samma
exportregler som varningen trots att både element och egenskap bytt namn.

~~~text
[element:tips|>
  placement:block
  content:blocks
  property:caption:type(string):optional(true):default(true)
  view:callout:tone(tip):headingFrom(caption)
<]
~~~

### Regler för bindningar

1. Läs rollen och kontrollera dess platser. `heading` kräver `level`,
   `link` kräver `target`, `code` tillåter `language` och `callout` tar
   `tone` och en valfri `heading`. Varje plats har en förväntad typ.
   `level` tar här ett heltal i intervallet 1–6. Övriga tar strängar.
2. `namn(värde)` är ett fast argument. `namnFrom(källa)` pekar på
   en deklarerad egenskap eller ett strukturellt värde som `size`.
   En bindning bär med sig förekomst, fältnamn och aktuellt värde.
   Saknas ett valfritt värde finns ändå platsen kvar i redigeraren.
3. Med enkelt `content` får en enradig vy automatiskt `body` för allt utom `empty`.
   En utskriven mall måste ange samma antal platser. Kontrollera detta
   på definitionen även om elementet just nu är tomt. `[p|]` har en
   redigerbar `body`. `[n]` har ingen.
4. Avvisa okända bindningar, fel typ, dubbla värden på samma plats,
   två redigerbara kopior av samma fält och överflödig eller saknad
   `body`. Bevara originalet vid fel. En okänd roll kräver stöd av
   värden eller ett uttryckligt reservval vid export.

### Prova gränsen mellan deklarationer och kod

I [provet med alla tio](exempel/deklarationer/vyer.pipe) används
`raw` och `code` både i löptext och som egna block. Varken `block`
eller `inline` behöver upprepas i vyn. Följ
[skrivprovet](SKRIVPROV.md#tio-element-i-samma-dokument) för att se
vilka ändringar som ska vara oberoende av varandra.

Kör även [det isolerade vyprovet](exempel/deklarationer/vyer.test.mjs)
från projektets rot med Node. Det använder bara inbyggda moduler.

~~~sh
node --test docs/exempel/deklarationer/vyer.test.mjs
~~~

Provet läser de enradiga vydeklarationerna, binder dem till färdiga
modellvärden och återger exempel som text. Det väljer kontroll efter
platsen i vyn och hämtar begränsningar från elementdefinitionen.
Byt `optional(true)` till `optional(false)` för rutans rubrik. Samma
textfält ska visas, men kommandot för att ta bort värdet försvinner.

Inget av elementen behöver egen kod för dessa val. Värden behöver
fortfarande kunna visa kontroller, redigera formaterad text, hantera
radslut och skriva lokala ändringar. De delarna och inläsningen av
dokumenttexten återstår att prova i den riktiga redigeraren.

### Vyer för samlingar

[Listor och tabeller](SYNTAX.md#namngivna-platser-och-upprepning)
har egna platser per förekomst genom `repeat`. En enkel `body`
fungerar som tidigare. Enradiga vyer använder rollens förval.

| Element | Kortform | Upprepning |
| --- | --- | --- |
| `ul` | `view:list:style(bullet)` | En post med nivå, `label` och `details` |
| `ol` | `view:list:style(number)` | Samma post med numrering |
| `table` | `view:table` | Rader med rubrikflagga och en följd av celler med `value` |

I [standard.pipe](../standard.pipe) visas den utskrivna mallen för
`table`. [Resepaketet](exempel/deklarationer/upprepning.pipe) visar
hur man binder om namnen för en lista.

## En länk i en varningsruta

Sätt [länken](exempel/lankar/fore.pipe) i [varningsrutan](exempel/deklarationer/fore.pipe).
Behåll dokumenthuvudet med `use` för `bazer/info`.

~~~text
[info.varning:"Viktigt"|>
Utresa från [a:"/karta"|södra [b|kajen]].
<]
~~~

Skribenten ska kunna ändra rubriken i rutan, välja en annan sida för
länken och redigera ordet **kajen** på plats. Webbplatsen vill samtidigt
använda sin egen komponent `Warning`. Om komponentens författare behöver
känna till hur Pipe skriver fetstil har vi lagt ansvaret på fel ställe.

## A. Låt vyn räcka

Här är de utskrivna motsvarigheterna till de två enradiga vyerna
för länken och varningen. I båda fallen ingår en enda roll i `view`.

~~~text
[view|>
  [link:targetFrom(url)|>
    body
  <]
<]
~~~

~~~text
[view|>
  [callout:tone(warning)|>
    field:title
    body
  <]
<]
~~~

Värden kan generera hela redigeringen för de här två elementen. Den
behöver veta **vad varje synlig del är bunden till**. En sträng som
råkar innehålla ”Viktigt” räcker inte för att hitta rätt källa.

| Del i mallen | Vad värden kan härleda | Vad skribenten ser |
| --- | --- | --- |
| `link:targetFrom(url)` | Länkens mål är en obligatorisk egenskap. | Ett adressfält när markören står i länken. I läsläge går länken att följa. |
| `body` i `a` | `content:inline` ger formaterad text. `requireText(true)` kräver text och `disallowDescendant:a` förbjuder nästlade länkar. | Redigera ”södra **kajen**” mitt i meningen. Ta bort länken och behåll fetstilen. |
| `callout:tone(warning)` | `warning` är ett fast värde i definitionen. | En varningsruta. Ingen väljare för typen av ruta. |
| `field:title` | En valfri sträng på just den här förekomsten. | Redigera rubriken på plats. När den saknas visas ”Lägg till rubrik” bara i redigeraren. |
| `body` i `varning` | `content:blocks` tillåter en följd av block. | Enter i stycket skapar ett nytt stycke i rutan. |

Det är rollen `link.target` som ger ett adressfält. En sträng med namnet
`url` i en annan mall kan betyda något annat. På samma sätt ska
`field:title` i rutan aldrig kunna ändra dokumenthuvudets `title`.
En redigerbar egenskap som saknar synlig plats får ett typstyrt fält
i elementets egenskapspanel. Samma innehåll har en redigerbar plats.

I den utskrivna formen binder `callout` det valfria fältet före `body`
till platsen `heading`. `field:title` på den platsen och
`headingFrom(title)` på en rad ger exakt samma vy. Att använda båda
i samma mall vore en dubbel bindning.

Att skapa en länk kräver ett extra steg. Markera en formaterad fras,
ange målet och bekräfta. Värden omsluter markeringen i en enda ändring.
Avbryt eller lämna målet tomt och originalet finns kvar. Vid delvis
överlapp gäller [reglerna för länkar](ELEMENT.md#vilka-element-får-kombineras).
En ny varning kan skapas direkt med plats för ett första stycke.

## B. Ange bara det som ska skilja sig

Lägg ett valfritt `editor` bredvid `view` i respektive definition.
Här vill paketet namnge kommandot och välja var fältet visas.

~~~text
[editor|>
  control:url:as(address):at(selection):label("Länkmål")
  action:unwrap:label("Ta bort länken")
<]
~~~

~~~text
[editor|>
  control:title:as(text):at(field):placeholder("Lägg till rubrik")
  action:unset:property(title):label("Ta bort rubriken")
<]
~~~

`control` anger en befintlig egenskap. `at(selection)` följer markeringen,
`at(field)` använder platsen för `field:title` och `at(panel)` flyttar
redigeringen till panelen. Ett flyttat fält kan fortfarande visas i
dokumentet. `action` namnger ett kommando som värden kan utföra.
`unwrap` behåller barnen om de är giltiga i föräldern. `unset` tar
bort en valfri egenskap, inklusive dess avgränsare. I
[reglerna för egna kommandon](KOMMANDON.md) använder vi samma `action`
för att välja när en åtgärd ska erbjudas i en listpost eller tabellcell.

En tom sträng och en utelämnad rubrik kan redan uttryckas i källan.
Behåll skillnaden. Ett uttryckligt kommando tar bort rubriken.
Att bara öppna ett tomt fält får aldrig skapa `:""`. Vid dubbla
kontroller, `unset` på ett obligatoriskt värde eller `at(field)` utan
motsvarande fält ska värden peka ut felet i definitionen.

**Behåll B som en liten lista med avvikelser.** Om vi upprepar `body`
och alla fält i en andra mall måste varje ändring i vyn också granskas
i redigeringsmallen.

## C. Byt en kontroll eller hela vyn med kod

Ett projekt vill söka bland sidor. Ersätt raden för `url` i B.

~~~text
control:url:as(address):component("site/pagePicker"):at(selection)
~~~

`address` är reservvalet om komponenten saknas. Så här skulle en
betrodd värd kunna registrera kontrollen och en helt egen visuell
redigerare för varningen. De två registreringarna är oberoende.

~~~ts
host.control("site/pagePicker", field =>
  pagePicker({ value: field.value, onPick: path => field.set(path) })
)

const warning = host.element("bazer/info", "varning")
host.editor(warning, ctx =>
  warningPanel({
    heading: ctx.field("title"),
    onRemoveHeading: () => ctx.unset("title"),
    content: ctx.body()
  })
)
~~~

`warningPanel` bestämmer hela gränssnittet för rutan. `ctx.body()` ger en
redigerbar yta för barnen med markör, markering och ångra. Även en
egenritad komponent kan skicka kommandon från egna reglage. Den egna
redigeraren fungerar även utan `view`. En medföljande mall ger andra
värdar ett sätt att visa samma innehåll.

### Bygg den gemensamma vyn i kod

Om flera mål ska dela en beräkning kan en funktion skapa precis samma
vy som mallen i A. Så här kan `render(model)` i
[tilläggsförslaget](TILLAGG.md#ett-litet-gränssnitt-att-prova) registreras.

~~~ts
host.view(warning, ctx => ctx.callout({
  tone: "warning",
  heading: ctx.field("title"),
  body: ctx.body()
}))
~~~

`ctx.field` behåller bindningen så att även en kodgenererad vy kan
få automatisk redigering. Om funktionen i stället räknar ut en rubrik
av flera egenskaper blir rubriken skrivskyddad. Redigera då de
ursprungliga egenskaperna i panelen eller ge dem en egen kontroll.
Det finns ingen entydig väg från en ändrad, beräknad text tillbaka
till de olika värdena.

Välj en gemensam vy per element. En värd som uttryckligen valt
funktionen ovan kan låta mallen vara reserv för miljöer utan kod.
En egen `editor` påverkar bara redigeringsläget. En helt egen läsvy
kan använda samma mekanism som övriga mål nedan, med visaren som mål.

Värden äger ändringen. Fältet är bundet till förekomst, egenskap och
dokumentrevision. `field.set("/hamn")` från sidväljaren och samma
värde från adressfältet ska ge exakt samma diff. Värden kontrollerar
reglerna, ändrar rätt tecken, läser om och sparar ett ångringssteg.
Ett gammalt svar från sidväljaren får aldrig hamna i nästa länk.
Egen grammatik inne i ett block kan använda [lokala ersättningar](TILLAGG.md#ett-litet-gränssnitt-att-prova).

Kodexemplen avser komponenter som programmet valt att köra. Ett namn
i en Pipe-fil får bara välja tillgängliga funktioner. För isolerade
tillägg skickas vybeskrivningar och kommandon över gränsen enligt
[tilläggsförslaget](TILLAGG.md#vem-får-läsa-och-skriva-vad).

## Samma dokument till flera mål

Utgå från dokumentmodellen vid varje export. Behåll kopplingen från
varje `body` till barnens originalnoder. Då kan ett mål välja en egen
komponent för en specifik varning och ändå använda standardreglerna för
stycket, länken och fetstilen. Redigerarens knappar, markör och
platshållare finns bara i redigeraren.

**HTML** kan tolka rollerna `callout`, `link` och `strong` direkt.

~~~html
<aside class="warning">
  <strong>Viktigt</strong>
  <p>Utresa från <a href="/karta">södra <strong>kajen</strong></a>.</p>
</aside>
~~~

**JSX och TSX** kan dela en skrivare för källkod. En möjlighet är att
projektet deklarerar en komponent för just det här elementet. Här är
ett förslag på en valfri regel bredvid `view` i elementdefinitionen.

~~~text
[output:tsx|>
  component:"site/Warning"
  prop:title:from(title)
  body
<]
~~~

Projektet kopplar `site/Warning` till en känd export i sin komponentkatalog.
`prop` binder en egenskap till ett argument. Utelämna argumentet om
egenskapen saknas. `body` skickar resultatet för barnen som `children`.
En möjlig genererad TSX-fil ser ut så här.

~~~tsx
import { Warning } from "./ui"

export default function Article() {
  return (
    <Warning title={"Viktigt"}>
      <p>Utresa från <a href={"/karta"}>södra <strong>kajen</strong></a>.</p>
    </Warning>
  )
}
~~~

Samma uttryck kan användas i en JSX-fil om projektet väljer samma
regel för `jsx`. Utan regeln kan JSX använda `<aside className="warning">`.
Ett separat mål för React kan returnera ett elementträd som applikationen
kan visa direkt, utan att generera en fil med källkod och importer.

**Helt i kod** kan projektet ersätta TSX-regeln för varningen. Värden
ger renderaren tillgång till ursprungsnoden även om vymall saknas.

~~~ts
host.component(tsx, "site/Warning", { from: "./ui", name: "Warning" })

host.render(tsx, warning, (node, ctx) => {
  const title = node.property("title")
  const props = title === undefined ? {} : { title: ctx.string(title) }
  return ctx.component("site/Warning", props, ctx.body())
})
~~~

`ctx.body()` gör ett nytt uppslag för varje barn i samma mål.
`ctx.defaultView()` kan användas för att dekorera hela standardvyn
utan att anropa den egna regeln igen. Välj en av dem om innehållet
ska visas en gång. HTML och övriga mål påverkas inte.

**Värden skriver koden.** Den samlar importer en gång per fil och
kodar text, attribut och strängliteraler i rätt sammanhang. Prova
rubriken `Pris {x} & "tid"`. Den ska visas bokstavligt. Varken `x`,
ett komponentnamn eller en importsökväg får bli körbar kod från
dokumentets text. Kontrollera tillåtna länkmål separat från citering.
Även `raw` är text vid HTML-export.

## Lägg till ett mål utan att ändra elementpaketen

Vänd på registreringen. En ny utgivare ska kunna lägga till ett mål
genom att tolka de gemensamma rollerna. Här är hela
urvalet som behövs för provet ovan, med avsiktligt bortvald typografi.

~~~ts
const plain = host.target<string, string>("site/plain", {
  text: value => value,
  join: parts => parts.join(""),
  views: {
    strong: ctx => ctx.body(),
    link: ctx => ctx.body() + " (" + ctx.target + ")",
    paragraph: ctx => ctx.body() + "\n\n",
    callout: ctx => {
      const tone = ctx.tone === "warning" ? "Varning" : ctx.tone
      const label = ctx.heading === undefined ? tone : tone + ": " + ctx.heading
      return "[" + label + "]\n" + ctx.body()
    }
  },
  finish: text => text.replace(/\n\n$/, "")
})
~~~

~~~text
[Varning: Viktigt]
Utresa från södra kajen (/karta).
~~~

Här får `callout` sina värden från den bundna vyn. `ctx.body()`
väljer enbart barnen, så att `field:title` inte kommer med två gånger.
Prova att lägga till ett eget element `tips` som använder `callout`.
Det ska få stöd för ren text utan någon ändring i exportören.

De två typerna i `target<Fragment, Result>` avser ett delresultat och
hela dokumentets resultat. Ett mål kan bygga text, ett träd, en lista
med ritkommandon eller ett eget format. Ge varje export en egen
kontext för exempelvis importer, numrering och resurser. `finish` kan
sammanställa hela dokumentet till en fil eller byteföljd. Inget steg
behöver gå via HTML eller starta en editor.

### När flera regler passar

1. Slå upp det lösta paketet, elementnamnet, eventuellt elementformat
   och valt mål. `info` är ett lokalt alias. Det kan bytas utan att
   påverka exporten.
2. Pröva först projektets uttryckliga val, sedan paketets regel för
   målet och sist målets tolkning av den gemensamma vyn. Två kandidater
   på samma nivå kräver ett val. Installationsordning ska sakna betydelse.
3. Om stöd saknas, visa källan i redigeraren. Vid strikt export, ange
   element, plats och mål och stoppa publicering. En enklare återgivning
   kan väljas uttryckligen med en varning. Ett fel i vald kod ska synas.
   Export ska aldrig skriva tillbaka till Pipe-filen.

## Vilket steg är värt att bygga först?

Jag skulle prova A, en utbytbar kontroll och två oberoende mål först.
Vänta med `output` i språket tills vi sett flera projekt göra samma
saker i kod. Den svåra frågan är om vi kan byta en enda del och ändå
behålla övriga beteenden.

~~~diff
 [info.varning:"Viktigt"|>
-Utresa från [a:"/karta"|södra [b|kajen]].
+Utresa från [a:"/hamn"|södra [b|kajen]].
 <]
~~~

1. Byt adress i standardfältet, ångra och välj samma sida i en egen
   kontroll. Upprepa med `:url("/karta")`. Behåll båda skrivsätten.
2. Ta bort länken. Kvar står `Utresa från södra [b|kajen].`
   Ångra ska återställa alla ursprungliga tecken.
3. Ta bort rubriken. Endast `:"Viktigt"` försvinner. Kontrollera att
   varken en tom rubrik eller platshållaren publiceras. Lägg tillbaka
   rubriken och jämför med [ändringen av bara rubriken](exempel/deklarationer/efter.pipe).
4. Byt varningens TSX-komponent. HTML och Pipe ska vara identiska före
   och efter. Byt sedan bara länkens TSX-regel. Den ska slå igenom även
   inuti varningen. Två varningar ska dela en enda import.
5. Stäng av sidväljaren. Adressfältet ska fungera. Stäng sedan av hela
   varningspaketet. Redigera nästa stycke och kontrollera att den okända
   varningen finns kvar byte för byte.
