# Förslag till första versionen av Pipe

Diskussionsunderlag för [steg 1](../PLAN.md#1-bestäm-språket-genom-att-skriva).
Det här är ett alternativ till delar av [syntaxförslaget](SYNTAX.md).
Prova gärna [de sju skrivproven](SKRIVPROV.md) innan du läser reglerna.
Exemplen beskriver önskat beteende. 2019 års parser är ingen referens för kortformerna.

## Tre frågor om varje element

1. **Var får elementet stå?** Ett block hör hemma i dokumentet. Ett
   inline-element hör hemma i texten i ett block.
2. **Var slutar det?** En kort rubrik slutar vid källradens slut, kort
   fetstil och kursiv vid en ordgräns enligt reglerna nedan. Med
   hakparenteser väljer skribenten gränsen själv. Ett uttryckligt
   block avslutas på en egen rad med lika många pilar som i öppningen.
3. **Hur läser vi innehållet?** Elementet anger om det innehåller
   Pipe, ordagrann text eller ingenting. I block anger pilarna
   läsregeln innan Pipe slår upp elementet.

~~~text
h2|Ta med b|tröjan, gärna av [i|ren ull]
~~~

Hela raden är en rubrik. Bara **tröjan** har extra fetstil, kommat hör
till den vanliga rubriktexten och *ren ull* är kursivt. Samma `b|tröjan` först
på en egen rad ger fetstil i ett stycke.

## Nio element

| Element | Skrivsätt | Betydelse och visuell redigering |
| --- | --- | --- |
| `p` | Vanlig text, `[p\|…]` eller `[p\|]` | Stycke. Enter delar, Backsteg vid nästa styckes början fogar ihop. |
| `h` | `h2\|Text` eller `[h2\|Text]` | Rubrik med absolut nivå 1–6. Välj nivå eller byt till stycke. |
| `b` | `b\|ord` eller `[b\|en fras]` | Fetstil på markerade tecken. |
| `i` | `i\|ord` eller `[i\|en fras]` | Kursiv på markerade tecken. |
| `a` | `[a:"/tur"\|nästa tur]` eller `[a:url("/tur")\|nästa tur]` | Länk. Redigera adress och visningstext var för sig. Ta bort länken och behåll textens format. |
| `n` | `[n]` | Synligt radbyte inom blocket. Skift+Enter infogar det. |
| `_` | `[_]` | Ett fast mellanslag. Infoga via kommando och visa med övriga osynliga tecken. |
| `raw` | `[raw\|[b\|hej]\|]` eller block med `[raw\|>>` | Visa exakt text med omgivningens typografi. |
| `code` | `[code:js\|items[0]\|]` eller block med `[code:js\|>>` | Visa kod. Välj, byt eller ta bort språk utan att ändra koden. |

Text är grundinnehållet. `n` och `_` tar ingen egen text och kan tas
bort som ett tecken. Begränsa kortformen för enstaka ord till `b` och
`i`. En ny elementtyp ska aldrig automatiskt ge en gammal rad som
`x|y` ny betydelse.

En rubrik kan redan visas med fet stil. Visa därför även aktiva format
i verktygsfältet när markören står i ordet. Annars kan man inte säkert
se vilka ord som förblir feta när rubriken görs om till ett stycke.

## Kortformen för ett ord

[2019 års utkast](syntax.pipe#L45-L52) har redan skillnaden mellan rad och
ord. [Det nyare förslaget](SYNTAX.md#3-markera-precis-de-tecken-som-avses)
lämnar ordformen utanför filsyntaxen. Jag föreslår att vi provar den i filen
med följande avgränsning.

1. `b|` och `i|` känns igen i början av textinnehåll, exempelvis direkt
   efter `h2|` eller länkens inledande deklaration, samt efter blanktecken,
   `[n]` eller `[_]`. De måste följas direkt av innehåll.
2. Läs till första blanktecken, källradslut, oskyddade `[` eller `]`,
   eller filslut. Blanktecken omfattar även tabb och fast mellanslag.
   Hakparentesen hör till omgivningen. Kortformen innehåller bara text.
3. Lämna hela den avslutande följden av `. , : ; ! ? …` utanför **om
   något återstår**. Interna skiljetecken är kvar. Om hela innehållet
   består av sådana tecken formateras allt, som i [utkastets `b|:`](syntax.pipe#L23).
4. Använd `[b|…]` och `[i|…]` för en exakt gräns, för flera ord eller
   för att lägga en markering inuti en annan. Understreck är alltid ett
   vanligt tecken i ett ord. `[_]` står för ett fast mellanslag.

| Källa | Resultat enligt förslaget |
| --- | --- |
| `b\|tröjan, gärna` | **tröjan**, gärna |
| `b\|18.30. Sedan` | **18.30**. Sedan |
| `b\|Va?!` | **Va**?! |
| `b\|:` | **:** |
| `b\|C++` och `b\|rapport_2026.txt` | **C++** och **rapport_2026.txt** |
| `b\|varm_tröja` | **varm_tröja** med synligt understreck |
| `b\|12[_]m/s` | Bara **12** är fetstilt. Skriv `[b\|12[_]m/s]` för hela uttrycket. |
| `b\|t.ex.` | **t.ex**. Skriv `[b\|t.ex.]` för att få med sista punkten. |
| `b\|ord,sedan` | **ord,sedan**. Ett inre komma avslutar ingenting. |
| `(b\|ord)` | Bokstavlig text. Skriv `([b\|ord])` för att markera ordet. |
| `b\|i\|ord` | Fet text som lyder `i\|ord`. Skriv `[b\|i\|ord]` för båda formaten. |
| `kub\|ord`, `A\|B`, `b\| ord`, `\|hej` | Vanlig text. Inget prefix börjar mitt i ett ord och inget hoppar över ett mellanslag. |

**Kostnaden för kortformen** är att nästa tecken kan ändra markeringen.
I `b|ord,` står kommat utanför. Skriv en bokstav direkt efter kommat
så hamnar det inuti. En ren mellanslagsregel tar i stället med kommat
redan i `b|tröjan, gärna`, vilket gick emot förväntningen i det första
läsprovet. Jämför med `[b|tröjan], gärna`. Den formen står sig även om
mellanslaget efter kommat tas bort.

**Förslag för den visuella redigeraren.** Skriv nya markeringar med
hakparenteser. Behåll befintliga kortformer så länge de uttrycker det
användaren avsåg. Utöka bara den berörda markeringen när gränsen behöver
skyddas. Ångra återställer även det ursprungliga skrivsättet.

| Före | Visuell åtgärd | Exakt källa efteråt |
| --- | --- | --- |
| `b\|tröja` | Byt ordet med fetstil aktiv | `b\|jacka` |
| `b\|tröja` | Sätt in ”varm ” först med fetstil aktiv | `[b\|varm tröja]` |
| `b\|tröja` | Skriv ett s direkt efter ordet med fetstil av | `[b\|tröja]s` |
| `b\|tröja` | Skriv ett utropstecken med fetstil aktiv | `[b\|tröja!]` |
| `b\|tröja` | Skriv samma tecken med fetstil av | `b\|tröja!` |
| `en b\|tröja` | Radera bara mellanslaget | `en[b\|tröja]` |
| `[b\|tröja]` | Byt ordet med fetstil aktiv | `[b\|jacka]` |

Källäge tolkar alltid de tecken författaren faktiskt skrev. I visuell vy
styr formateringen vid markören. Efter en ersättning måste samma text och
format gå att läsa tillbaka, också på båda sidor om ändringen.

## Vilka element får kombineras?

Tabellen gäller direkt innehåll. Begränsningen för länkar gäller på
alla djup. Kortformerna `b|ord` och `i|ord` läser bara text även där
formen med hakparenteser får innehålla andra element.

| Förälder | Block | Text | `b i` | `a` | `n _` | `raw code` i löptext |
| --- | --- | --- | --- | --- | --- | --- |
| Dokument | Ja | Blir ett stycke | I ett stycke | I ett stycke | I ett stycke | I ett stycke |
| `p` eller `h` | Nej | Ja | Ja | Ja | Ja | Ja |
| `b` eller `i` | Nej | Ja | Ja | Ja, utanför en länk | Ja | Ja |
| `a` | Nej | Ja | Ja | Nej | Ja | Ja |
| `raw` eller `code` | Nej | Ordagrant | Nej | Nej | Nej | Nej |
| `n` eller `_` | Nej | Nej | Nej | Nej | Nej | Nej |

Blockkolumnen omfattar `p`, `h` och blockformerna av `raw` och `code`.
Exempelvis är `[a:"/api"|[code|getUser()|]]` en länk med kod som text.
I `[code|[a:"/api"|getUser()]|]` syns alla tecken utan någon länk.

- **Format är oberoende.** `[b|[i|ord]]` och `[i|[b|ord]]` ger samma
  visning. Två lager fetstil ger fortfarande fetstil. Att stänga av
  fetstil tar bort den för hela markeringen, oavsett antal lager.
  Spara aldrig om redan fungerande nästling bara för att byta ordning.
- **En länk har ett mål.** `[b|[a:url("/x")|karta]]` och
  `[a:url("/x")|[b|karta]]` är båda giltiga. `a` inuti `a` är ogiltigt
  även med `b` emellan. Inne i en länk öppnar länkkommandot dess mål.
  Vid delvis överlapp med en befintlig länk får användaren först välja
  om den ska tas bort. Bevara text och format.
- **Överlapp får delas upp.** Vid korsande gränser delas `b` eller `i`
  där det behövs. Behåll en befintlig länk hel. Ett adressbyte ska
  fortfarande vara en enda ändring.

Markera ”tröja och” och slå på kursiv.

~~~diff
-En [b|varm tröja] och en jacka.
+En [b|varm [i|tröja]][i| och] en jacka.
~~~

Markera ”södra kajen” och slå på fetstil. Länken börjar mitt i markeringen.

~~~diff
-Gå till södra [a:url("/karta")|kajen nu].
+Gå till [b|södra ][a:url("/karta")|[b|kajen] nu].
~~~

”Kajen nu” är klickbart i båda versionerna. Mellanslaget efter ”södra”
ingår i fetstilen. Det får varken försvinna eller bli en del av länken.

## Rader, block och deras gränser

Pipe läser [blockets gränser](SYNTAX.md#block-med-egna-gränser)
innan innehållet skickas till elementet. Antalet pilar räcker för
att välja läsregel, även för en läsare utan tillägg.

| Form | Hur kärnan hittar slutet | Exempel |
| --- | --- | --- |
| Strukturerad, `\|>` och `<]` | Matcha varje avslutare med det senast öppnade blocket. | `[p\|>` eller ett tillägg som innehåller andra block |
| Ordagrann, `\|>>` och `<<]` eller fler pilar | Sök bara den egna slutraden med exakt rätt antal pilar. | `[raw\|>>`, `[code:js\|>>` eller ett tillägg med eget språk |

Elementet avgör sedan om formen och barnen är tillåtna. Ett `p` med
ett inre block är fel enligt kombinationstabellen. `[code|>` med en
pil är också fel, även när inga barn hittades. Markera felet och behåll
källan. Att byta namn på ett block ska aldrig flytta dess slut.

Öppning och avslutning står på egna rader även i tomma block. De får
föregås av mellanslag eller tabbar. Indrag styr aldrig nästlingen.
Bevara varje innehållsrad som den står, även i ett indraget block.

- En fysisk källrad slutar vid ett radslut eller filslut. Ett radslut
  mellan textrader i samma stycke visas som ett mellanslag. En eller
  flera tomrader skiljer stycken. Filens sista radslut ger inget extra
  mellanslag. Bevara befintliga radslut, blankrader och upprepade blanksteg.
- `h1|` till `h6|` känns igen i första kolumnen. En rubrik tar en
  källrad. I `[h2|…]` måste hela blocket stå på egen rad. `[n]` får
  bryta visningsraden även i en rubrik. `h+|`, `h7|` och indragna
  `h2|` är vanlig text. En rubrik bryter ett pågående stycke.
- Föreslaget tillägg till `[p|]` är `[p|text]`. Då kan man skriva i
  ett tomt stycke utan att ta bort dess gränser. För ett explicit
  stycke med flera källrader prövar vi `[p|>` och `<]`. Inuti tolkas
  mjuka radslut som mellanslag. Nya vanliga stycken skrivs som ren text.
  `p|` skulle ge ett tredje skrivsätt och lämnas utanför.
- Ett enskilt element får aldrig korsa en blockgräns. `b`, `i` och `a` kan
  gå över mjuka radslut i full form. Vid fetstil eller kursiv över flera block får varje
  block sitt eget spann. En ny länk måste rymmas i ett block. Om Enter
  delar en länk mitt i texten får delarna var sin länk med samma mål.
  Skift+Enter behåller en länk med `[n]` inuti.
- Visuell radbrytning vid fönsterkanten påverkar aldrig källan. Kommandot
  ”Dela källraden här” får ersätta ett mellanslag med ett radslut när
  visningen bevaras. En rad som därmed skulle bli en rubrik behöver
  skyddas, exempelvis med `h2\|`. I en rubrik kan kommandot inte användas.

**Ett lättmissat fall.** Byt rubriken i mitten till brödtext. Att bara
ta bort `h2|` skulle slå ihop tre block. Bevara gränserna genom att
infoga två tomrader, eller välj ett explicit stycke. Följande är
förväntad diff när vi använder vanliga stycken.

~~~diff
 Före
-h2|Beslut
+
+Beslut
+
 Efter
~~~

Om bara nivån ändras i `[h2|Beslut]` ska endast siffran bytas.
Ett tomt dokument öppnas med en markör och förblir tomt tills man skriver.

### Små prov på gränserna

I tabellen betyder ↵ ett fysiskt radslut i filen.

| Källa och visning | Visuell åtgärd | Förväntad källa | Motexempel |
| --- | --- | --- | --- |
| `A↵B`, ett stycke | Enter före B vid den mjuka brytningen | `A↵↵B` | `A[n]B` är ett enda stycke |
| `A↵[p\|]↵B`, tre stycken | Skriv X i det tomma stycket | `A↵[p\|X]↵B` | `A↵X↵B` är ett enda stycke |
| `[h2\|Vind]`, rubrik | Byt till nivå 3 | `[h3\|Vind]` | `[b\|[h3\|Vind]]` lägger ett block i löptext |
| `[i\|hård vind]`, båda orden kursiva | Ta bort kursiv från ”hård ” | `hård [i\|vind]` | `i\|hård vind` ger kursiv på första ordet |
| `[a:url("/x")\|karta]`, en länk | Byt mål till /y | `[a:url("/y")\|karta]` | `[a\|karta]` saknar mål |
| `A B`, en rad vid tillräcklig bredd | Ersätt mellanslaget med Skift+Enter | `A[n]B` | `A↵B` ger ingen tvingad brytning |
| `12 m/s`, kan radbrytas | Infoga fast mellanslag i stället | `12[_]m/s` | `12_m/s` visar ett understreck |

## Ordagrant innehåll

| Element | Placering | Läs innehållet som |
| --- | --- | --- |
| `p h` | Block | `pipe` med inline-element |
| `b i a` | I löptext | `pipe` med tillåtna barn enligt tabellen ovan |
| `n _` | I löptext | `empty`, varken text eller barn |
| `raw code` | I löptext eller block | `literal`, ett sammanhängande stycke originaltext |

För `raw` och `code` skiljer vi på två placeringar.

| Placering | Öppning | Avslutning | Om användaren skriver fler rader |
| --- | --- | --- | --- |
| I en mening | `[code\|` | `\|]` på samma rad | Erbjud omvandling till block |
| Eget block | `[code\|>>` på egen rad | `<<]` på egen rad | Behåll blockets form |

I löptext anger elementdefinitionen att innehållet är ordagrant.
Som block kräver både `raw` och `code` minst två pilar. Behåll
källpositionerna för deklaration, innehåll och avslutning var för sig.
Se [exempel på båda formerna](SYNTAX.md#8-ordagrann-text-och-kod).

### Redigera ordagrann text visuellt

- **Skapa och visa.** Markera text och välj ”Ordagrann text” eller ”Kod”.
  Erbjud också ett eget block för båda. Visa aktivt element i verktygsfältet
  även när `raw` ser likadant ut som texten runt omkring.
- **Skriv och klistra in.** Visa tecknen precis som de skrevs. Enter i
  ett block infogar ett verkligt radslut. Vid flerradig inklistring i
  ett spann, erbjud att göra det till ett eget block före inklistringen.
  Bevara texten på båda sidor om spannet i var sitt stycke om den finns.
- **Ändra format.** Användaren kan formatera hela spannet utifrån.
  För att bara fetmarkera en del behöver redigeraren dela spannet eller
  erbjuda omvandling till vanlig text. Pipe-kod som skrivs inuti förblir
  synlig text. `language` styr enbart presentationen av `code`.
- **Spara lokalt.** Behåll fungerande avgränsare. I löptext kräver
  `|]` fler hakparenteser, som i `[[…|…|]]`. Om en ny innehållsrad
  efter eventuellt indrag är exakt `<<]` i ett block med två pilar,
  välj `|>>>` och `<<<]`. Fortsätt till nästa lediga längd vid behov.
  Ändra bara det berörda blockets gränser och minska aldrig antalet
  automatiskt. Både `|]` och `<]` får stå ensamma i ett ordagrant block.
- **Ta bort och ångra.** Skilj på att radera innehållet och att ta bort
  elementet med texten kvar. Vid omvandling till vanlig text skyddas
  specialtecken så att samma text syns efter omladdning. Ångra återställer
  både innehåll och ursprunglig ram byte för byte.

| Före | Visuell åtgärd | Exakt källa efteråt |
| --- | --- | --- |
| `[raw\|[b\|hej]\|]` | Behåll texten och ta bort `raw` | `\[b\|hej\]` |
| `[code:js\|items[0]\|]` | Byt språk till TypeScript | `[code:ts\|items[0]\|]` |
| `[code:language("ts")\|x\|]` | Ta bort språket | `[code\|x\|]` |
| `[code\|x\|]` | Ersätt x med `[p\|]` | `[[code\|[p\|]\|]]` |
| `[[code\|[p\|]\|]]` | Ersätt innehållet med x | `[[code\|x\|]]` |

En saknad avslutare i ett spann ger fel på den aktuella raden. Ett
block kan innehålla både rubriker och blankrader som data. Om avslutaren
saknas, markera öppningen, visa den osäkra delen i källäge och hindra
visuella omskrivningar där. Behåll originalet och tillåt säker redigering
före blocket. Låt skribenten reparera gränsen uttryckligen.

## Standardegenskaper

En standardegenskap är den egenskap som får anges utan namn. Varje
element får ha högst en. I förslaget har `a` standardegenskapen `url`
och `code` har `language`. Övriga element, inklusive `raw`, saknar
standardegenskap. Rubriknivån i `h2` hör till elementets storlek.

Håll isär fyra frågor när vi beskriver en egenskap. Redan i
[det äldre utkastet](standard.pipe#L10-L17) deklarerades `optional`
och `default` var för sig.

| Begrepp | Fråga | `a.url` | `code.language` |
| --- | --- | --- | --- |
| `default` | Får namnet och parenteserna utelämnas? | Ja | Ja |
| `optional` | Får hela egenskapen saknas? | Nej | Ja |
| `defaultValue` | Finns ett förbestämt värde om egenskapen saknas? | Nej | Nej |
| `deriveFromContent` | Får elementet härleda värdet från innehållet? | Nej | Nej |

Ett okänt språk bevaras och koden visas utan språkberoende färgläggning.
För en länk krävs adress och synlig länktext. Även `[a|https://example.org]`
saknar adress som egenskap. `[a:"/tur"|]` saknar synlig länktext.

### Hur värdet får sitt namn

1. Slå upp elementets definition. Ett namnlöst argument får förekomma
   en gång och måste stå först bland egenskaperna. För `a` får det
   namnet `url` oavsett vad strängen innehåller.
2. Kontrollera sedan egenskapernas namn, antal argument och värden.
   `url` kräver exakt ett icke-tomt värde. `[a:"/x":url("/y")|Gå]`
   och `[a:url("/x"):url("/y")|Gå]` ger därför samma fel om dubbla
   adresser. `[b:"/x"|Gå]` saknar en standardegenskap att knyta värdet till.
3. Bevara den skrivna formen och värdets exakta plats i källan. Vid fel
   markeras det berörda uttrycket. Låt det stå kvar utan att välja ett
   mål och låt skribenten fortsätta arbeta i andra block.

Den allmänna regeln tillåter ytterligare **namngivna** egenskaper efter
det namnlösa värdet. Om `a` senare får `target` skulle
`[a:"/tur":target("_blank")|Gå]` ange både adress och fönster.
I första versionen är `target` okänd. Egenskaper med flera argument
kräver alltid namn och parenteser, som i [utkastets `ref`](syntax.pipe#L22).
Referenser och härledda rubriknamn ingår inte i första versionen.

### Samma länkdialog, två skrivsätt

`[a:"/karta"|södra kajen]` och `[a:url("/karta")|södra kajen]`
öppnar samma dialog med adressen `/karta`. Redigeraren ska kunna
ändra målet utan att röra formateringen i länktexten och tvärtom.

| Före | Visuell åtgärd | Exakt källa efteråt |
| --- | --- | --- |
| `[a:"/x"\|[b\|Gå]]` | Byt mål till `/y` | `[a:"/y"\|[b\|Gå]]` |
| `[a:url("/x")\|[b\|Gå]]` | Byt mål till `/y` | `[a:url("/y")\|[b\|Gå]]` |
| `[a:karta\|Gå]` | Byt mål till `/karta` | `[a:"/karta"\|Gå]` |
| `[a:url("/x")\|Gå]` | Byt mål till `karta` | `[a:url("karta")\|Gå]` |
| `[a:"/x"\|[b\|Gå]]` | Ta bort länken | `[b\|Gå]` |

Se [syntaxreglerna för värden](SYNTAX.md#4-egenskaper-och-länkar).
I skrivproven använder vi tills vidare `:url("…")` när en helt ny länk
skapas visuellt. Befintliga länkar behåller sitt skrivsätt. Ångra ska
återställa även eventuella citattecken som lades till eller togs bort.

## Bokstavlig text och fel

I löptext skyddar `\[`, `\]`, `\|` och `\\` motsvarande tecken.
`C:\Temp` och `[12]` förblir vanlig text. Vid inklistring av vanlig text
ska `b|ord` sparas som `b\|ord` där det annars skulle bli fetstil.
En synlig `[b|ord]` kan sparas som `\[b|ord\]`. Ett citerat öppningstecken
startar inget nytt element.

En okänd deklaration som `[väder|vind]` eller en okänd egenskap bevaras
exakt och markeras. Ett saknat `]` får som längst påverka aktuellt
block. Vid exempelvis `[b|hej` följt av en tomrad eller en ny rubrik
går det fortfarande att ändra nästa block. En trasig länk får aldrig
bli en klickbar länk med ett gissat mål.

## Vad återstår att välja?

1. **Kortformens värde.** Prova kommat, förkortningen, filnamnet och
   en formulering inom parentes. Om gränsen blir för svår att förutse
   kan `b|` och `i|` vara skrivkommandon som infogar hakparenteser.
2. **Styckets fulla form.** Pröva att skriva i `[p|]` mellan två stycken
   och sedan radera texten. Jämför med att lägga till och ta bort
   tomrader runt stycket. Behåll full form om det ger tydligare diffar.
3. **Nyskapade länkar.** Båda skrivsätten är giltiga. Använd
   [skrivprov 5](SKRIVPROV.md#5-länkar) för att avgöra vilket som
   passar bäst när redigeraren skapar en ny länk. Om långa adresser
   stör läsningen i båda fallen, pröva referenser separat.
4. **Innehåll i nya block.** Pröva [listor och tabeller](LISTOR-TABELLER.md)
   med [samma gränssnitt som andra tillägg](TILLAGG.md). Låt samma
   rutnät redigera båda tabellformerna. Pröva [ett kodblock i en
   listpost](NASTLADE-BLOCK.md) och kontrollera att blocket bevaras
   även utan sitt tillägg.

Listor, tabeller, bilder, relativa rubriknivåer, referenser och egna
element ligger utanför de nio element vi nu provar.
Alla nio element ovan måste kunna skapas, ändras, tas bort och ångras
visuellt innan de ingår i en publicerbar version.
