# Pipe – syntax att pröva för hand

Det här är ett förslag för [återstartsplanen](../PLAN.md). Exemplen beskriver
den tänkta betydelsen. Dagens parser kan ännu inte läsa dem pålitligt.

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

## Sju beslut att pröva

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

Börja med ett namngivet fält för länkens mål. Citattecken låter värdet
innehålla kommatecken, parenteser och lodstreck. Inuti värdet står `\"` för
ett citattecken och `\\` för ett omvänt snedstreck. Länkar får innehålla
formaterad text men inte andra länkar.

```diff
-Se [a:url("/turer(2)")|nästa tur] för tider.
+Se [a:url("/turer(3)")|nästa tur] för tider.
```

Prova även `[a:"/turer(2)"|nästa tur]` på papper. Den är kortare,
men kräver att skribenten känner till elementets standardegenskap.
Välj ett skrivsätt för nya länkar när vi har provat båda. Om långa adresser
stör läsningen är [utkastets referenser](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/spec.pipe#L57-L67)
nästa sak att utforska. Ett namngivet mål bör överleva att rubriktexten
ändras. Dubbla mål behöver en synlig varning.

### 5. Vanlig text med specialtecken

```text
Kör git log | head och kontrollera A|B.
Filnamnet är rapport_2026.txt och rabatten är 20 %.
Skriv \[b|exempel\] för att visa syntaxen.
h1\|Detta ska synas som text.
```

Ett ensamt lodstreck är text. Bara en känd blockinledning i början av en rad
eller en elementdeklaration inom hakparenteser ger det särskild betydelse.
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

Om handledningen blir svår att skriva är det ett konkret skäl att
prioritera ett läsbart sätt att ange ordagrann text och kod.

## Vad vi behöver avgöra efter proven

- Kan en läsare utan instruktioner förutse skillnaden mellan ny källrad,
  nytt stycke och `[n]`? Blir det lätt att lägga till en mening i båda lägena?
- Var börjar uttrycken skymma innehållet? Jämför särskilt korta länkar,
  långa webbadresser och överlappande formatering.
- Går det att hålla samma regler för en teknisk artikel och ett vanligt
  brev? Prova att skriva ett skalexempel, en sökväg och en lista.

[Grammatikskisserna](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/grammar.pipe)
innehåller flera konkurrerande list- och tabellformer. Låt en verklig
omflyttning av en listpost och en ändring i en tabellcell avgöra vilka
som går vidare. Kommentarer, automatisk innehållsförteckning och inkludering
av andra filer behöver också egna regler för vad användaren ser och faktiskt
ändrar innan de tas in i språket.
