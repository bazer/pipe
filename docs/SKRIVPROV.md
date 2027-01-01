# Sju skrivprov för Pipe

De här proven hör till [förslaget för första versionen](ELEMENT.md).
Läs först exemplen som vanlig text. Gör uppgifterna på papper eller i en
texteditor. Stanna före facit. Stryk under exakt de tecken du tror får
formatering och ringa in det du behövde gissa.

## 1. Utflykten

~~~text
h1|Kvällstur till fyren

Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00.
Överfarten tar tjugo minuter.
Ta med en b|tröja och en ficklampa.
Vi är tillbaka senast 22.00.

[h2|Vid hård vind]

Turen ställs in om det blåser mer än 12[_]m/s.
~~~

Var och när samlas vi? Hur många stycken finns det utöver rubrikerna?
Ändra tiden till 18.30. Byt därefter ut det fetstilta ordet mot
”varm tröja” med båda orden i fetstil. Gör också en version där bara
”varm” är fetstilt. Jämför vad som behöver ändras.

## 2. Mötesprotokollet

~~~text
h1|Styrelsemöte

h2|Beslut
Vi öppnar bryggan den 15 maj.
Maja beställer i|skyltarna före dess.

h2|Anmärkning
Belysningen behöver ses över.
~~~

Gör en länk av ”15 maj” med målet /beslut/7. Byt ansvarig till Sam.
Flytta sedan hela beslutet inklusive rubriken sist i dokumentet.
Vilken text räknade du till beslutet? Ska punkten vara klickbar?

## 3. En teknisk instruktion

~~~text
h1|Kontrollera rapporten

Öppna C:\Temp och leta efter b|rapport_2026.txt i listan.
Kör git log | head och jämför med A|B i exemplet [12].

Skicka till Södra kajen[n]Brygga 4 före klockan 17.00.
~~~

Skriv av filnamnet exakt. Markera bara ”rapport_2026” med fetstil och
låt filändelsen vara vanlig text. Var syns ett radbyte i adressen?
Byt ”Brygga 4” till ”Brygga 5” och håll ihop orden på samma rad.

## 4. Ur Pipes egen specifikation

Det här skriver om avsnittet om egenskaper i
[2019 års utkast](syntax.pipe#L23) för den mindre grammatiken.

~~~text
h2|Länkar

Skriv ett b|: mellan elementets namn och egenskapen.
Skriv \[a:url("/karta")|kartan\] för att visa [a:url("/karta")|kartan].
Lägg skiljetecknet efter länken.
~~~

Vilket tecken är fetstilt? Hur många länkar kan du följa? Byt målet
för den klickbara länken till /hamn. Lämna det skrivna exemplet orört.

## 5. Länkar

Öppna [Resan till fyren](exempel/lankar/fore.pipe) eller utgå från
texten nedan. Ange för varje länk vad som syns, vilka tecken som är
fetstilta och vilken adress som ska visas i länkdialogen.

~~~text
h2|Resan till fyren

Utresa från [a:"/karta"|södra [b|kajen]].
Hemresa till [a:url("/karta")|södra [b|kajen]].

Se [a:"/turer(2)?dag=fre&tur=3"|avgångarna] och [a:karta|översikten].
~~~

1. Byt adress för både utresan och hemresan till `/hamn`. Börja med
   utresan och kontrollera att hemresan fortfarande har sitt gamla mål.
2. Byt ”avgångarna” till ”tiderna”. Behåll länkens hela adress.
3. Ändra den sista länkens mål från `karta` till `/karta`. Hur lite
   behöver du ändra för att uttrycka det?
4. Spara, öppna på nytt och kontrollera varje länk. Pröva även att ångra
   alla ändringar före stängning i en separat omgång.

**Leta efter fel.** Läs varje rad nedan som ett eget försök. Vilka
adresser kan redigeraren använda utan att gissa? Markera exakt var
det blir fel. Prova att ändra en annan mening i nästa stycke.

~~~text
[a|/hamn]
[a:"/karta":url("/hamn")|Kajen]
[a:"/karta","/hamn"|Kajen]
[a:/hamn|Kajen]
[b:"/hamn"|Kajen]
[a:"/hamn"|Kajen]
~~~

## 6. Ordagrann text

Öppna [Skriv av exakt](exempel/raw/fore.pipe). Skriv av det du tror att
läsaren ser, inklusive radslut och indrag. Vilka ord är fetstilta?

~~~text
h2|Skriv av exakt

Skriv [raw|[n]|] i filen. Spara den i [raw|C:\Temp|].

[raw|>>
    Södra kajen
    Brygga 4

    Märkning  [b|last]
<<]
~~~

1. Ersätt det första exemplet `[n]` med de fyra synliga tecknen `[p|]`.
   Ändra bara själva exemplet. Vad händer med avgränsarna?
2. Ändra bryggnumret till 5. Behåll blankraden och båda mellanslagen
   efter ”Märkning”. Kontrollera även sökvägen efter omladdning.
3. I ett separat försök, klistra in raden `[b|hej]` i ett nytt
   ordagrant block. Jämför med att skriva samma rad i vanligt källäge.
4. Lägg till `[ul|>` och `<]` på var sin rad i det nya blocket.
   Vilka tecken syns nu? Behöver blockets gränser ändras?
   Ångra tillägget och ta bort det ordagranna formatet med bibehållen
   visning av `[b|hej]`.

## 7. Kod

Öppna [Första värdet](exempel/code/fore.pipe). Markera var varje
kodexempel slutar. En av uppgifterna är att färdigställa ett exempel
som visar hur man skriver ett kodblock i Pipe.

~~~text
h2|Första värdet

Använd [code:js|items[0]|] för att läsa det första värdet.

[code:language("js")|>>
const items = ["[p|]", "<<]"];
console.log(items[0]);
<<]

Så här skriver du exemplet i Pipe.

[code:pipe|>>
[code:js|>>
console.log(items[0]);
<<]

Prova sedan med en annan lista.
~~~

1. Byt språk till `ts` för koden i meningen. Låt båda blockens språk stå kvar.
2. Byt `items[0]` mot `items.at(0)` i JavaScript-blocket. Titta särskilt
   på strängarna `"[p|]"` och `"<<]"` och på det namngivna språkfältet.
3. Skriv en ny rad som enbart innehåller `<<]` sist **inuti** Pipe-exemplet
   i den visuella vyn. Läsaren ska nu kunna kopiera ett komplett kodblock.
   Vad får ändras utanför den inklistrade raden?
4. Prova separat att ta bort en avslutare i löptext och därefter byta
   sista `<<]` mot `|]` i originalet. Vilken text går att tolka säkert?

**Kort prov på blockgränsen.** Läs de två exemplen nedan. Lägg till
`items[1]` på en egen rad efter `items[0]` i blocket. Prova därefter
att tömma blocket utan att ta bort det.

~~~text
[code|items[0]|]

[code|>>
items[0]
<<]
~~~

**Felprov med en pil.** Förutsäg var de två blocken nedan slutar.
Byt `bazer.ruta` mot `code` utan att ändra någon pil. Vad blir fel?

~~~text
[bazer.ruta|>
[raw|>>
<]
<<]
<]
~~~

## Jämför två skrivsätt

Prova varje par i båda riktningarna. Läs först och skriv sedan om
meningen utan att titta. Anteckna om resultatet ändrade betydelse.

~~~text
Ta med b|tröjan, gärna av ull.
Ta med [b|tröjan], gärna av ull.

Vi möts vid [a:url("/karta")|södra kajen].
Vi möts vid [a:"/karta"|södra kajen].

Se [a:url("https://exempel.se/turer(2)?hamn=sodra&dag=fredag")|avgångarna].
Se [a:"https://exempel.se/turer(2)?hamn=sodra&dag=fredag"|avgångarna].
~~~

Var slutar fetstilen? Vilket länkskrivsätt gick lättast att återskapa?
Om båda långa adresserna stör läsningen, pröva att flytta adressen ur
meningen i ett separat försök.

---

## Facit enligt förslaget

Varje ändring nedan är ett eget prov för den visuella vyn. Läs in filen
igen efteråt och jämför med den avsedda visningen. Ångra ska återställa
alla ursprungliga byte. Enbart öppna och spara ska ge tom diff.

### Utflykten

Två stycken. I det första syns fyra meningar i följd. Södra kajen är
länktext och tiden är 18.00. Det fasta mellanslaget håller ihop 12 och m/s.

~~~diff
-Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00.
+Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.30.
~~~

Markera det feta ordet och skriv ”varm tröja” med fetstil aktiv.

~~~diff
-Ta med en b|tröja och en ficklampa.
+Ta med en [b|varm tröja] och en ficklampa.
~~~

Om bara ”varm” ska vara fetstilt räcker i stället denna ändring.

~~~diff
-Ta med en b|tröja och en ficklampa.
+Ta med en b|varm tröja och en ficklampa.
~~~

En omformatering av rubriken längre ned skulle vara ett fel i båda fallen.
Jämför även [de två oberoende ändringarna i planen](../PLAN.md#det-första-provet).

### Mötesprotokollet

Markera datumet fram till punkten och ange adressen i länkdialogen.
Punkten förblir vanlig text. Ändra sedan namnet. Kursiven ska vara orörd.

~~~diff
-Vi öppnar bryggan den 15 maj.
-Maja beställer i|skyltarna före dess.
+Vi öppnar bryggan den [a:url("/beslut/7")|15 maj].
+Sam beställer i|skyltarna före dess.
~~~

Vid flytten följer rubriken ”Beslut” och de två meningarna med. Båda
underrubrikerna behåller nivå 2. ”Anmärkning” står kvar med sin egen text.

### Instruktionen

Hela filnamnet **rapport_2026.txt** är först fetstilt. Ta bort fetstil
från de sista fyra tecknen. Understrecket finns kvar i filnamnet.

~~~diff
-Öppna C:\Temp och leta efter b|rapport_2026.txt i listan.
+Öppna C:\Temp och leta efter [b|rapport_2026].txt i listan.
~~~

Lodstrecken i kommandot och i A|B samt hänvisningen [12] syns som text.
Adressen har ett synligt radbyte före ”Brygga”. Byt siffran och ersätt
mellanslaget med ett fast mellanslag.

~~~diff
-Skicka till Södra kajen[n]Brygga 4 före klockan 17.00.
+Skicka till Södra kajen[n]Brygga[_]5 före klockan 17.00.
~~~

### Specifikationen

Kolonet är fetstilt. Läsaren ser ett bokstavligt exempel och kan klicka
på en enda länk. Ändra målet via länkdialogen.

~~~diff
-Skriv \[a:url("/karta")|kartan\] för att visa [a:url("/karta")|kartan].
+Skriv \[a:url("/karta")|kartan\] för att visa [a:url("/hamn")|kartan].
~~~

### Länkar

Första stycket innehåller två självständiga länkar med samma mål
`/karta` och samma länktext ”södra **kajen**”. Punkten efter varje
länk står utanför. `url` är standardegenskap för `a`. I utresan
är namnet underförstått och i hemresan står det utskrivet.

~~~diff
-Utresa från [a:"/karta"|södra [b|kajen]].
-Hemresa till [a:url("/karta")|södra [b|kajen]].
+Utresa från [a:"/hamn"|södra [b|kajen]].
+Hemresa till [a:url("/hamn")|södra [b|kajen]].
~~~

I sista stycket har ”avgångarna” adressen `/turer(2)?dag=fre&tur=3`.
Textbytet påverkar bara ordet. ”Översikten” har först det relativa
målet `karta`. När vi lägger till snedstrecket krävs även citattecken.

~~~diff
-Se [a:"/turer(2)?dag=fre&tur=3"|avgångarna] och [a:karta|översikten].
+Se [a:"/turer(2)?dag=fre&tur=3"|tiderna] och [a:"/karta"|översikten].
~~~

Jämför hela filen med [förväntat resultat](exempel/lankar/efter.pipe).
Att lägga till `url(…)` på utresan eller ta bort det på hemresan är
ett fel även om båda länkarna ser rätt ut. Ångra ska återställa
[originalfilen](exempel/lankar/fore.pipe) byte för byte.

**Facit för felproven**

| Rad | Bedömning |
| --- | --- |
| 1 | `url` saknas. Texten efter lodstrecket är bara länktext. |
| 2 | Det andra kolonet inleder en andra deklaration av `url`. Ingen av adresserna får väljas automatiskt. |
| 3 | Kommat utanför citattecknen inleder ett extra argument. `url` tar exakt ett värde. |
| 4 | Snedstrecket i `/hamn` kräver att värdet omges av citattecken. |
| 5 | `b` har ingen standardegenskap. Ett namnlöst argument är ogiltigt här. |
| 6 | Giltig länk med texten ”Kajen” och målet `/hamn`. |

På rad 1–5 ska felet gå att hitta utan att källan skrivs om. Kontrollera
att ändringen i nästa stycke går att spara och att felraden är orörd.

### Ordagrann text

I brödtexten syns `[n]` och `C:\Temp` med vanlig typografi. Blocket
har fyra innehållsrader inklusive en tomrad. Hela `[b|last]` syns som
text. Inget i blocket är fetstilt.

~~~diff
-Skriv [raw|[n]|] i filen. Spara den i [raw|C:\Temp|].
+Skriv [[raw|[p|]|]] i filen. Spara den i [raw|C:\Temp|].
~~~

Det nya exemplet innehåller `|]`. Med dubbla hakparenteser går det att läsa
tillbaka hela `[p|]`. Endast en siffra behöver ändras i adressen.

~~~diff
-    Brygga 4
+    Brygga 5
~~~

Jämför med [resultatet för raw](exempel/raw/efter.pipe). I det separata
försöket visar det ordagranna blocket `[b|hej]`. I ett vanligt stycke
ger samma källtext **hej**. De nya raderna `[ul|>` och `<]` syns
ordagrant. De två pilarna runt blocket räcker fortfarande. När bara
`[b|hej]` återstår och formatet tas bort ska stycket innehålla
`\[b|hej\]` i källan så att hakparenteserna förblir synliga.

### Kod

Det finns ett kodspann och två kodblock. `items[0]` visas i sin helhet.
Byt bara språkets värde i spannet.

~~~diff
-Använd [code:js|items[0]|] för att läsa det första värdet.
+Använd [code:ts|items[0]|] för att läsa det första värdet.
~~~

I JavaScript-blocket är `|]` vanlig text. `<<]` mitt på en rad
avslutar heller inte blocket. Bevara hela den första kodraden.

~~~diff
 [code:language("js")|>>
 const items = ["[p|]", "<<]"];
-console.log(items[0]);
+console.log(items.at(0));
 <<]
~~~

Pipe-exemplet börjar som två synliga rader. `[code:js|>>` är en
kodrad. När läsaren ska se `<<]` som tredje rad behöver det yttre
blocket tre pilar i båda ändar. Ingen kodrad får nya skyddstecken.

~~~diff
-[code:pipe|>>
+[code:pipe|>>>
 [code:js|>>
 console.log(items[0]);
 <<]
+<<<]
~~~

Jämför med [resultatet för code](exempel/code/efter.pipe). Sista
meningen ska ligga kvar utanför blocket. För båda filparen gäller
att ångra ska återställa originalet, inklusive radslut och indrag.

**Kort prov på blockgränsen.** Första exemplet är ett kodspann i ett
stycke. Det andra är ett eget block. Endast den nya raden tillkommer.

~~~diff
 [code|>>
 items[0]
+items[1]
 <<]
~~~

När båda raderna har raderats står `[code|>>` omedelbart följt av
`<<]` på nästa rad. Det tomma blocket går fortfarande att redigera.

**Felprov med en pil.** Den första `<]` ingår i `raw`. `<<]` stänger
`raw` och den sista `<]` stänger rutan. Namnbytet till `code` lämnar
båda gränserna på samma plats. Markera att `code` kräver minst två
pilar. Behåll källtexten utan att försöka rätta den automatiskt.

**Saknad avslutare.** Ett oavslutat spann påverkar som längst samma
källrad. En ensam rad med `|]` avslutar aldrig ett block.
För ett block utan avslutare kan även en rubrik eller blankrad ingå
i koden. Visa felet vid öppningen, bevara resten och tillåt rättning
i källäge. En gissad blockgräns får aldrig ligga till grund för sparad
omformatering.

### Jämförelseparen

Båda versionerna av ”Ta med **tröjan**, gärna av ull” lämnar kommat
utanför enligt förslaget. Om du vill markera även kommat behöver du
skriva `[b|tröjan,]`. Prova nu att ta bort mellanslaget efter kommat
i källtexten och förutsäg vad som händer i respektive version.

Länkparen har samma visning och mål inom varje par. Båda skrivsätten
är giltiga. Jämför hur lätt det är att hitta länktexten och att skriva
en ny länk ur minnet. Det hjälper oss välja hur den visuella redigeraren
ska skriva nya länkar.

### Så bedömer vi förslaget

Samla läsarens förutsägelse, den faktiskt skrivna raden och eventuella
fel per prov. Skilj på ”jag kunde läsa meningen” och ”jag visste exakt
vilka tecken som var formaterade”. Om kortformen ofta kräver en förklaring,
pröva samma mening med enbart hakparenteser innan vi tar in den i filformatet.

## Fortsatta prov med block

- Flytta ”Varma kläder” med båda underposterna sist i
  [packlistan](exempel/lista/fore.pipe). Jämför med [facit](exempel/lista/efter.pipe).
- Sätt tiderna till 18.30 och 22.00 i tidtabellen med
  [en rad per tur](exempel/tabell/fore.pipe) respektive
  [en rad per cell](exempel/tabell-celler/fore.pipe).
  [Samma prov i båda formerna](LISTOR-TABELLER.md#samma-prov-i-båda-formerna)
  testar även texten `A | B` i en cell.
- Gör ”Kontrollera svaret” till ett delsteg i [instruktionen](exempel/nastlat/fore.pipe).
  Kopiera koden från kodvyn före och efter och jämför varje tecken.
  [Provet med nästlade block](NASTLADE-BLOCK.md) visar vad som händer
  i Git när någon samtidigt ändrar koden.
- Pröva [fri nästling](FRI-NASTLING.md#skrivprov-för-b). Lägg till
  en rad med `<]` i `raw` och ändra en tid efter ett okänt tillägg.
  Jämför [före](exempel/fri-nastling/fore.pipe) och
  [efter](exempel/fri-nastling/efter.pipe) med och utan tillägget.

## Fortsatta prov med deklarationer

**Nio element ur samma paket.** Läs [det korta dokumentet](exempel/deklarationer/nio.pipe)
med [standardbiblioteket](../standard.pipe). Rubriken har nivå två.
Kommat efter ”tröjan” är vanligt. ”Ren ull” är kursivt och ”första”
är fetstilt inuti länken. `[n]` bryter raden före ”Brygga” och `[_]`
håller ihop `12` och `m`. I nästa stycke visas `[n]` bokstavligt.
Det uttryckliga stycket följs av två ordagranna block. De två
mellanslagen framför `[b|Södra kajen]` finns kvar.

Byt i en kopia av standardbiblioteket ut `view:link:targetFrom(url)`
mot [den utskrivna länkmallen](VYMALLAR.md#a-låt-vyn-räcka). Samma
adress och formatering ska gå att läsa tillbaka. Prova sedan `h7|`
först på en rad. Det är vanlig text. Nivå sju ska inte gå att välja
för en rubrik. Markera fel för `[a:""|text]` och en länk inuti
ett fetstilt ord i en annan länk.

**En deklarativ varningsruta.**

1. Öppna [resan](exempel/deklarationer/fore.pipe) med det lokala
   [paketet](exempel/deklarationer/info.pipe). Hitta dokumentets
   titel, rubriken i texten och varningsrutans rubrik. Sista raden
   `title:"Det här är vanlig text"` ska synas som ett vanligt stycke.
2. Ändra bara rutans rubrik till ”Före avfärd”. Jämför med
   [facit](exempel/deklarationer/efter.pipe). Bara `Viktigt` ska
   ersättas. Ångra och jämför med originalet byte för byte.
3. I en separat kopia, skriv `[pipe:syntax("1.0")|>` och omge raden
   med `author` med hakparenteser. Ta bort indraget på `use`. Gör om
   steg 2. Alla tre valen ska stå kvar i källan. Upprepa med LF och CRLF.
4. Byt `version("2.0.0")` i `use` till `version("2.0.1")`. Nu saknas
   en matchande paketversion. Ändra dokumenttiteln och kontrollera att
   hela rutan bevaras i källäge, även fetstilen på ”ficklampa”.
5. Prova `[pipe:1.10|>` i en läsare som bara känner till `1.0`.
   Hela dokumentet ska ligga kvar i källäge. Inga paket ska läsas.
   Prova också en dubbel `syntax` och ett saknat slutcitat i `title`.
   Bevara de felaktiga raderna och visa felet där det uppstod.

### Tio element i samma dokument

Läs [hela provet](exempel/deklarationer/vyer.pipe) med
[de gemensamma vyerna](VYMALLAR.md#tio-element). Varje uppgift
börjar med originalet. Ångra ska återställa samma källtecken.

1. Ändra rubriken ovanför rutan från nivå två till tre. Endast
   siffran i `h2|` ändras. Titeln i huvudet och rutans rubrik står kvar.
2. Ta bort rutans rubrik med kommandot för att ta bort en egenskap.
   `[info.varning:"Viktigt"|>` blir `[info.varning|>`. Kontrollera
   att det går att lägga tillbaka rubriken på samma plats. En befintlig
   `:""` ska fortfarande gå att skilja från en utelämnad rubrik.
3. Ändra länkens mål till `/hamn`. Fetstilen på ”kajen”, radbytet,
   kursiven och det fasta mellanslaget ska ligga kvar.

~~~diff
-Utresa från [a:"/karta"|södra [b|kajen]].[n]Gå [i|minst] 12[_]m.
+Utresa från [a:"/hamn"|södra [b|kajen]].[n]Gå [i|minst] 12[_]m.
~~~

4. Ta bort `[n]` efter punkten. Nu försvinner bara det synliga
   radbytet. Det andra `[n]` står kvar som tre tecken i `raw`.
5. Ändra språket till `ts` i kodblocket. Endast `js` på öppningsraden
   ändras. Exemplet i löptext behåller `js`. Vid HTML-export ska
   `<` i båda jämförelserna visas som ett tecken. De två inledande
   mellanslagen i det ordagranna blocket ska synas.
6. Byt `title` till `caption` i paketets `property` och i `headingFrom`.
   Gör om steg 2 utan att ändra filen med provet. Det namnlösa värdet
   ska fortfarande fungera. Byt bara på ett ställe och kontrollera att
   felet pekar på definitionen och att rutan bevaras.

### En gren och en kolumn

Använd [läsproven för semantiska mål](SEMANTISKA-MAL.md#två-läsprov)
och [standardbiblioteket](../standard.pipe).

1. Markera Kläder. Alla fyra poster till och med Vantar hör till
   `branch`. Markera i stället Mössa och flytta sist bland syskonen.
   Mössa och Varm mössa hamnar tillsammans efter Vantar, före Mat.
   Upprepa med [resepaketets](exempel/deklarationer/upprepning.pipe)
   `stops` och `depth`. Byt där bara `depth` i `target` till `level`.
   Felet ska synas på deklarationen även med en tom lista.
2. Flytta `column` sist från den tomma tidscellen. Jämför med
   [diffen för kolumnflytten](OPERATIONER.md#tabell). Upprepa från
   rubriken Tid och med [en cell per rad](exempel/tabell-celler/fore.pipe).
   Ångra återställer hela tabellen i ett steg.
3. Ta bort sista cellen inklusive dess avgränsare i en datarad.
   Försök flytta första kolumnen. Alla rader har en första cell men
   radbredderna skiljer sig. Ingen rad får ändras.
