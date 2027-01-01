# Listor och tabeller i Pipe

I [syntaxförslaget](SYNTAX.md#block-med-egna-gränser) öppnar `[namn|>`
ett block och `<]` på egen rad stänger det. Vi går vidare med **A för
både listor och tabeller**. För tabeller prövar vi också B som ett
uttryckligt val i samma tillägg. Det ger oss ett tidigt test av att
samma visuella redigering kan bevara två olika sätt att skriva filen.
`ul`, `ol` och `table` finns i [standard.pipe](../standard.pipe).
De använder [namngivna innehållsplatser och upprepning](UPPREPNING.md).

## Listor

Läs [packlistan](exempel/lista/fore.pipe) som ren text. Vilka saker
hör till ”Varma kläder”? Flytta hela den gruppen sist, utan att förlora
fetstilen på gruppens namn eller ändra länken till kartan.

### A. Ett tecken per nivå

~~~text
[ul|>
> Ficklampa
> [b|Varma kläder]
>> Mössa
>> Vantar
> Vatten
> [a:"/karta"|Karta]
<]
~~~

### B. Ett namn och en nivå (bortvalt)

~~~text
[ul|>
li|Ficklampa
li|[b|Varma kläder]
li2|Mössa
li2|Vantar
li|Vatten
li|[a:"/karta"|Karta]
<]
~~~

I **A** har syskon på samma nivå lika breda
markörer och varje nivå flyttar textens början ett steg åt höger.
B återanvänder formen för rubriker och gör en djup nivå lätt att
ange med en siffra. Läsaren måste däremot läsa siffrorna för att se
skillnaden mellan `li2` och `li3`.

### Regler att prova

- `ul` ger punkter och `ol` ger nummer i visningen. Samma innehåll
  fungerar i båda. Byt listtyp genom att ändra namnet i öppningen.
  Vid infogning i en numrerad lista räknas numren om i vyn.
- Nivån är absolut. Första posten har nivå 1. Nästa post får ligga kvar,
  gå en nivå djupare eller återgå till valfri grundare nivå.
  En underpost hör till den senaste föregående posten en nivå närmare roten.
- Räkna sammanhängande `>` i början av raden, följda av ett
  mellanslag. Därför visar `> > 10 kg` texten ”> 10 kg” på nivå 1.
  I postens text fungerar vanlig Pipe, inklusive länkar, `[n]` och kod.
- Prova en fysisk rad för postens text. Enter delar en post, Skift+Enter
  infogar `[n]`. En ny underpost skapas med ett eget kommando.
  I [provet med nästlade block](NASTLADE-BLOCK.md) kan en post dessutom
  äga exempelvis ett kodblock. Hela blocket följer med vid flytt.

### Redigera en gren

En gren löper från postens början fram till nästa post på samma eller
grundare nivå, eller till innehållets slut. Flytta hela intervallet.
Vid flytt till samma nivå går det att återanvända alla tecken i det.

~~~diff
 > Ficklampa
-> [b|Varma kläder]
->> Mössa
->> Vantar
 > Vatten
 > [a:"/karta"|Karta]
+> [b|Varma kläder]
+>> Mössa
+>> Vantar
~~~

Jämför med [förväntad packlista](exempel/lista/efter.pipe). Prova
sedan att göra ”Vantar” till en huvudpost. Det tar bort ett enda `>`.
Vid nivåbyte för en hel gren ändras alla postmarkörer i samma lista
med samma antal `>`. Hoppa över innehållet i tillhörande block.

**Motprov.** Flytta ”Varma kläder” in under ”Mössa”. Redigeraren ska
stoppa flytten eftersom målet finns inuti den egna grenen. Om någon
skriver `>>> Mössa` direkt efter `> Varma kläder`, markera hoppet på
den felaktiga raden. Bevara samtliga tecken tills skribenten rättar det.

## Tabeller

Läs [tidtabellen](exempel/tabell/fore.pipe). Hur många kolumner finns
det? Vilken tid saknas? Sätt utresan till 18.30 och hemresan till 22.00.

### A. En tabellrad per källrad

~~~text
[table|>
^ Tur | Tid | Plats
> Utresa | 18.00 | [a:"/kaj"|Södra kajen]
> Hemresa | | Fyren
<]
~~~

`^ ` markerar en valfri rubrikrad först i tabellen. `> ` börjar en
datarad. Läs först radmarkören och därefter cellerna på den raden.

1. På översta nivån delar ett oskyddat `|` celler om det på vardera
   sidan finns mellanslag eller en gräns för radens innehåll. Därför
   ryms `A|B` i en cell. Skriv `A \| B` för att visa ”A | B”.
2. Hoppa över kompletta inline-element och skyddade tecken när
   avgränsare söks. Även ett citerat värde eller ett kodspann får
   innehålla ` | `. Vid en trasig konstruktion markeras den osäkra
   raden så att inga efterföljande celler skrivs om av misstag.
3. Bevara mellanslagen runt avgränsarna i källan. De ger utrymme för
   frivillig kolumnjustering. Använd `raw` för betydelsefulla blanksteg
   i cellens kanter. `[n]` ger en synlig radbrytning inom cellen.
4. `> | B | C`, `> A | | C` och `> A | B |` har tre celler vardera.
   Den tomma cellen står först, i mitten respektive sist. Rubrikraden
   eller första dataraden bestämmer antalet kolumner. `> A | C` i en
   trekolumnstabell ger ett fel. Ett program kan inte veta var luckan är.

~~~diff
-> Utresa | 18.00 | [a:"/kaj"|Södra kajen]
-> Hemresa | | Fyren
+> Utresa | 18.30 | [a:"/kaj"|Södra kajen]
+> Hemresa | 22.00 | Fyren
~~~

Jämför med [förväntad tidtabell](exempel/tabell/efter.pipe). I första
raden ändras bara tiden. I andra raden fyller vi den tomma cellen
och infogar ett avskiljande mellanslag. Ingen annan kolumn justeras.

### B. En cell per källrad

~~~text
[table:syntax(cells)|>
^ Tur
| Tid
| Plats
> Utresa
| 18.00
| [a:"/kaj"|Södra kajen]
> Hemresa
|
| Fyren
<]
~~~

`^` eller `>` inleder första cellen i en ny tabellrad. `|` i första
kolumnen inleder nästa cell på samma tabellrad. Skriv ett mellanslag
efter markören följt av innehållet. En ensam markör ger en tom cell.
Ett `|` före första raden är ett fel. Samma regler för rubrikrad,
kolumnantal och formatering som i A gäller. Inuti en cell
behöver `git log | head` inga extra skyddstecken. Cellgränserna kan
hittas innan tillägget ber Pipe tolka formateringen. Det är lätt att
granska en lång cell, men svårare att läsa av alla tider i en kolumn.

**Varför ange formen?** Raden `> A | B` har två celler i A och en i B.
Ett program som gissar utifrån efterföljande rader kan ändra tolkning
av den första raden medan man skriver den andra. Förslaget är att
`[table|>` alltid ger A och `[table:syntax(cells)|>` ger B. `syntax`
är en valfri namngiven egenskap för `table`. Ett okänt värde bevaras
i källäge. Ändra aldrig form automatiskt när en cell blir lång.

### Vad händer i Git?

Jag prövade båda varianterna med `git merge-file -p` i båda riktningarna.
Två skribenter utgick från samma tidtabell ovan. Den ena bytte ”Utresa”
till ”Extratur”. Den andra gjorde en av ändringarna i tabellen nedan.

| Andra skribentens ändring | A, en rad per tur | B, en rad per cell |
| --- | --- | --- |
| Bytte ”Södra kajen” till ”Norra kajen” | Konflikt | Båda ändringarna kom med |
| Bytte 18.00 till 18.30 | Konflikt | Konflikt |

I B skiljer tidsraden namnet från platsen. När namnet och tiden ändras
ligger raderna intill varandra och även B fick en konflikt i det här
provet. A ger bäst överblick över tidtabellen. B blir intressant när
flera personer ofta arbetar med var sin långa cell på samma rad.

### Tre avgörande motprov för A

~~~text
[table|>
^ Exempel | Betydelse
> [code|git log | head|] | Visa historik
> [a:"/kaj"|[b|Södra] kajen] | Visa karta
> A \| B | Visa ett lodstreck
<]
~~~

Alla rader har två celler. Markera ”kajen” i länken och slå på kursiv.
Enbart `kajen` ska ändras till `[i|kajen]`. Kontrollera efter omladdning
att hela ”Södra kajen” fortfarande har samma mål.

**Infoga en kolumn.** Lägg till ”Spår” före ”Plats” i den ursprungliga
tidtabellen. Lämna samtliga nya dataceller tomma. Varje berörd rad
får en insättning på samma logiska plats.

~~~diff
-^ Tur | Tid | Plats
-> Utresa | 18.00 | [a:"/kaj"|Södra kajen]
-> Hemresa | | Fyren
+^ Tur | Tid | Spår | Plats
+> Utresa | 18.00 | | [a:"/kaj"|Södra kajen]
+> Hemresa | | | Fyren
~~~

**Ändra en uppställd tabell.** Låt kolumnerna bli tillfälligt ojämna.
Om skribenten vill justera hela tabellen görs det med ett eget kommando.

~~~diff
 ^ Tur     | Tid   | Plats
-> Utresa  | 18.00 | [a:"/kaj"|Södra kajen]
+> Extra avgång  | 18.00 | [a:"/kaj"|Södra kajen]
 > Hemresa | 22.00 | Fyren
~~~

### Samma prov i båda formerna

Öppna [A](exempel/tabell/fore.pipe) och [B](exempel/tabell-celler/fore.pipe)
i samma rutnätsvy. För båda ska modellen innehålla en rubrikrad och
två datarader med tre celler vardera. Södra kajen länkar till `/kaj`.
Hemresans tid är tom. Källintervall och skrivsätt sparas vid sidan av
det som syns i rutnätet.

1. Öppna och spara båda utan ändring. Filerna ska vara byte-identiska
   med sina respektive original.
2. Ändra samma två tider och jämför med [facit för A](exempel/tabell/efter.pipe)
   och [facit för B](exempel/tabell-celler/efter.pipe). I B ändras
   enbart de två tidsraderna nedan. Läs om, jämför rutnäten och ångra.

~~~diff
-| 18.00
+| 18.30
 | [a:"/kaj"|Södra kajen]
 > Hemresa
-|
+| 22.00
~~~

3. Ersätt ”Fyren” med vanlig text `A | B`. I A ska det stå
   `> Hemresa | | A \| B` och i B ska sista cellen bli `| A | B`.
   Efter omladdning har båda fortfarande tre kolumner. Ett kodspann
   med samma text ska däremot skrivas `[code|A | B|]` i båda formerna.
4. Infoga ”Spår” som i kolumnprovet. I B tillkommer `| Spår` före
   `| Plats` och en ensam `|` före varje plats. En saknad cell i en
   felaktig rad måste stoppa hela kommandot i båda formerna.

**Gräns för försöket.** Börja med samma redigeringskommandon och två
sätt att läsa och skriva källan. Om ett byte av tid kräver skilda
kommandon i vyn är redigeraren för beroende av källsyntaxen. Automatisk
konvertering mellan formerna behövs inte för att bevisa detta.

## Vad ska vi bygga först?

Pröva listan med `>` och tabellen med sina två skrivsätt via
[samma API som externa tillägg](TILLAGG.md#listor-och-tabeller). De tvingar
oss att pröva två olika redigeringar. En lista behöver flytta befintlig
källa som en enhet. En tabell behöver göra flera små ändringar samtidigt.
I båda fallen ska en enda ångraåtgärd återställa originalfilen.
