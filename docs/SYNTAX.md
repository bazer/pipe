# Pipe – syntax att pröva för hand

Det här är ett förslag för [återstartsplanen](../PLAN.md). Exemplen beskriver
den tänkta betydelsen. Dagens parser kan ännu inte läsa dem pålitligt.

I [förslaget till första versionen](ELEMENT.md) prövar vi även `b|ord`
och `i|ord` som filsyntax. [Sju skrivprov med facit](SKRIVPROV.md)
visar vilka ändringar den visuella redigeraren då behöver klara.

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
den avslutande hakparentesen för att även markera kommat. I förslaget
är `b|varm_tröja` vanlig text. Prova gärna `b|` som ett frivilligt
skrivkommando i redigeraren innan vi överväger det som filsyntax.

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
  avgör vad ett namnlöst värde betyder. I förslaget har `a` egenskapen
  `url` och `code` egenskapen `language`.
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
