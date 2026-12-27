# Fri nästling i Pipe

**Valt för syntaxförslaget, alternativ B.** Antalet pilar avgör om
Pipe söker efter barn. Varken indrag, elementnamn eller installerade
tillägg behövs för att hitta [blockets gränser](SYNTAX.md#block-med-egna-gränser).
I löptext behåller `[code|items[0]|]` sin nuvarande betydelse.

## En öppning och en avslutning per block

~~~text
[ol|>
> Packa
[ul|>
> Ficklampa
> Batterier
<]
> Gå till båten
<]
~~~

Första `<]` stänger punktlistan. Andra `<]` stänger den numrerade
listan. Kärnan håller reda på öppna block i en stack. Listtillägget
bestämmer sedan att punktlistan hör till ”Packa”. Det går att hitta
båda slutraderna även om läsaren saknar stöd för listor.

**Varför räcker det inte att räkna?** I [skrivprov 7](exempel/code/fore.pipe)
står följande halvfärdiga exempel.

~~~text
[code:pipe|>>
[code:js|>>
console.log(items[0]);
<<]
~~~

Här är `[code:js|>>` en kodrad. Räknar vi den som en öppning saknas
plötsligt en slutrad. Samma problem uppstår när ett okänt tillägg
innehåller till exempel en logg med halvskriven Pipe.

Kärnan behöver veta **om den ska leta efter barn** innan den läser
innehållet. Det måste framgå av filen och Pipes fasta regler. En
installerad version av ett tillägg får aldrig flytta en blockgräns.

## B. Låt pilen ensam styra läsningen

~~~text
[bazer.ruta|>
[code:python|>>
if svar:
    print(svar[0])
<<]
[bazer.logg|>>
<]
[oklar|>
<<]
<]
~~~

Här har rutan två barn. Loggen innehåller precis två rader. En läsare
utan något av tilläggen kan visa hela rutan i källäge och fortsätta
med nästa block. En läsare med enbart rutan kan visa koden och bevara
loggen som en okänd del.

| Öppning | Vad kärnan söker | Avslutning |
| --- | --- | --- |
| `[namn\|>` | Barnblock och slutraden för det senast öppnade blocket | `<]` |
| `[namn\|>>` | Bara den egna slutraden, även för okända namn | `<<]` |
| `[namn\|>>>` | Bara den egna slutraden när `<<]` också ingår i innehållet | `<<<]` |

`raw` och `code` kräver minst två pilar i blockform. En enda pil
ger ett formfel vid kontrollen av elementet. Ett namnbyte kan aldrig
ändra läsregeln för ett redan avgränsat block.

**Kollision i ett kodexempel.** För att färdigställa exemplet i
[skrivprov 7](SKRIVPROV.md#7-kod) behöver vi kunna visa även slutraden
i koden.

~~~text
[code:pipe|>>>
[code:js|>>
console.log(items[0]);
<<]
<<<]
~~~

Välj ett antal pilar vars exakta slutrad är ledig. Behåll fungerande
ramar vid redigering. Omgivande block påverkas inte när ett barn får
fler pilar.

**Bortvalda alternativ.** I A fick `raw` och `code` ordagrann läsning
redan vid en pil. Då behövde kärnan känna till två särskilda namn.
C gav block ett eget slutord via `:end(LOGG)` och `<LOGG]`. B låter
oss använda samma regel för alla namn utan att reservera en egenskap.

## Så läser vi B

1. Känn igen en öppning enbart när hela raden är en giltig
   blockdeklaration. Hoppa över inledande mellanslag och tabbar för
   att känna igen gränser. Läs citerade egenskaper innan `|>` söks.
   `[code|> fil.txt|]` och `Skriv [ul|>` öppnar inga block.
2. Spara namn, källposition, antal pilar och läsregel på stacken.
   Ett nytt block behöver varken samma eller större indrag än sin
   förälder. Spara all källtext, inklusive indrag, utan normalisering.
3. I ett ordagrant block kan bara dess egen slutrad ändra stacken.
   Allt annat är data. I ett block som tillåter barn, öppna ett barn
   för varje ny blockdeklaration. `<]` stänger alltid översta blocket
   i det läget. Sök aldrig längre ned i stacken efter en träff.
4. Slutraden måste efter eventuella inledande mellanslag eller tabbar
   vara exakt rätt antal `<` följt av `]`, utan efterföljande tecken.
   Även en indragen slutrad i ordagrann text kräver därför en ledig
   ram. Behåll [regeln för radslut](SYNTAX.md#block-med-egna-gränser).
5. Ge varje tillägg det egna källintervallet och i förekommande fall
   barnens intervall. Visa ett okänt block som en sammanhållen del.
   Låt aldrig en installerad komponent inuti ett okänt block köras
   bara för att kärnan känner igen dess öppning.

**Indrag i koden.** En indragen öppning flyttar ingen kodrad. Varje
mellanslag i `if`-satsen och före `print` tillhör Python. Använd
visuell indragning i editorn om kodblocket ska visas längre åt höger.

**Fel och återhämtning.** En avslutare utan öppning eller en avslutare
med fel längd i ett strukturerat block ger ett fel. Inuti ett ordagrant
block är andra längder data. Vid filslut med kvarvarande öppningar
ska läsaren markera dem och bevara den osäkra delen i källäge. Gissa
aldrig en gräns vid nästa rubrik. Om en inklistrad slutrad råkar bilda
ett giltigt dokument går det inte alltid att upptäcka avsikten i efterhand.
I kodvyn kan redigeraren välja en ledig ram före inklistringen.

## Skrivprov för B

Öppna [originalet](exempel/fri-nastling/fore.pipe) med och utan
tilläggen för `bazer.ruta` och `bazer.logg`. Den numrerade listan har
fyra poster. Rutan hör till tredje posten. ”Stäng anslutningen” ska
alltid ligga utanför rutan. Klockslaget står efter hela listan.

1. Kopiera Pythonkoden. `if` ska börja i första kolumnen och `print`
   ska föregås av fyra mellanslag. Lägg till en post före den första,
   gör ”Läs första värdet” till en underpost och kontrollera att koden
   är oförändrad. Ångra båda stegen.
2. Lägg till en rad med `<]` efter `[ul|>` i det ordagranna exemplet.
   Ramen med två pilar ska räcka. Båda raderna ska synas ordagrant.
3. Ändra klockslaget till 18.30. Jämför med [facit](exempel/fri-nastling/efter.pipe).
   Hela rutan, inklusive båda raderna i loggen, ska vara byte-identisk
   med originalet. Ångra båda ändringarna och jämför med originalfilen.

~~~diff
 [raw|>>
 [ul|>
+<]
 <<]
~~~

~~~diff
-Nästa körning kl. 18.00.
+Nästa körning kl. 18.30.
~~~

**Motprov.** Lägg till `<<]` på egen rad i loggen. Bara loggens
öppning och avslutning behöver tre pilar. Ta sedan bort den nya
avslutningen i källäge. Varken rutans eller listans `<]` får stänga
loggen. Upprepa med LF, CRLF och utan radslut sist i filen.
