# Nästlade block i Pipe

I [alternativ B](FRI-NASTLING.md) är indrag valfritt. Antalet
pilar anger om Pipe söker efter barn. I en [lista](LISTOR-TABELLER.md#listor)
anger `>` och `>>` posternas nivå inom listan.

## Gör en post till en underpost

Utgå från [tre steg](exempel/nastlat/fore.pipe). Gör ”Kontrollera svaret”
till ett delsteg under ”Hämta data”. Efter ändringen ska läsaren se
steg 1 med ett delsteg och sedan steg 2, ”Spara resultatet”. Kodexemplet
hör till delsteget.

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

En enda markör avgör hur djupt posten ligger.

~~~diff
-> Kontrollera svaret
+>> Kontrollera svaret
~~~

Listan får det avgränsade kodblocket och knyter det till närmast
föregående post. Vid flytt av en gren följer hela blocket med.
Ett `>` i koden ändrar aldrig listnivån.

## Vad kostar ett nivåbyte i Git?

I det tidigare försöket jämförde vi tre sätt att ange indrag.
Fast marginal gav varje rad i barnblocket två extra mellanslag.
Med nivåberoende marginal fick varje rad två mellanslag per postnivå.
I det tredje fallet stod blocket utan marginal som i exemplet ovan.

En skribent lade till `>` framför ”Kontrollera svaret”. En annan bytte
`svar[0]` mot `svar[-1]` i samma exempel. Vi mätte antalet ersatta
källrader för **enbart nivåbytet** och sammanfogade sedan ändringarna.

| Skrivsätt | 2 kodrader | 100 kodrader | Samtidig kodändring |
| --- | ---: | ---: | --- |
| Fast marginal | 1 | 1 | Båda ändringarna kom med |
| Marginal efter postnivå | 5 | 103 | Konflikt |
| Ingen marginal | 1 | 1 | Båda ändringarna kom med |

En ersatt rad räknas som en borttagen och en tillagd rad i
`git diff --no-index --numstat`. I det längre provet lade vi till
98 indragna anrop från `print(0)` till `print(97)` efter den andra
kodraden. Resultatet var detsamma med LF och CRLF och i båda
riktningarna för `git merge-file -p`.

**Slutsats för B.** Vi behöver inte skriva om några kodrader vid
nivåbyte. Koden kan också flyttas in i eller ut ur listan med
oförändrat indrag. En fysisk flytt kan fortfarande ge en borttagning
och en insättning i Git.

### Upprepa det korta provet med fri nästling

Jämför [originalet](exempel/nastlat/fore.pipe) med
[nivåbytet](exempel/nastlat/niva.pipe) och [kodändringen](exempel/nastlat/kod.pipe).
Båda ordningarna ska ge [samma fil](exempel/nastlat/tillsammans.pipe).
Kör i Bash från repots rot. `cmp` är tyst vid lika filer.

~~~bash
(
  set -euo pipefail
  cd docs/exempel/nastlat
  git merge-file -p niva.pipe fore.pipe kod.pipe | cmp - tillsammans.pipe
  git merge-file -p kod.pipe fore.pipe niva.pipe | cmp - tillsammans.pipe
)
~~~

## Indrag som läshjälp

Använd `>>` för en vanlig underpost. Ett eget block är användbart när
en numrerad instruktion innehåller en punktlista, som här. Indragen
före blockgränserna kan tas bort utan att nästlingen ändras.

~~~text
[ol|>
> Packa
  [ul|>
> Ficklampa
> Batterier
    [table|>
^ Typ | Antal
> AA | 4
    <]
  <]
> Gå till båten
<]
~~~

Tabellen hör till ”Batterier”. Tabellens `> AA` är en datarad och
påverkar ingen postnivå. Byt `4` till `6` i rutnätet. Bara siffran
ska ändras i filen.

## Vad får koden innehålla?

I första exemplet får den som kopierar koden från kodvyn exakt följande
text, utan avslutande radslut.

~~~python
if svar:
    print(svar[0])
~~~

De fyra mellanslagen före `print` tillhör Python. Även om skribenten
drar in öppningen och avslutningen påverkas inga innehållsrader.
Bevara tabbar, tomrader och befintliga radslut. Ett utdrag ur en
funktion kan ha betydelsefulla mellanslag på **varje** rad.

### Motprov med Pipe som kod

~~~text
[ul|>
> Visa en lista
[code:pipe|>>
[ul|>
> Bara ett exempel
<]
<<]
> Fortsätt
<]
~~~

Den yttre listan har två poster. Koden innehåller en hel lista med
en post, inklusive raden `<]`. Ta bort exempelraden `<]` i kodvyn.
Behåll de två pilarna vid sparande. Ångra och bekräfta att varje
tecken återställs.

## Fungerar det utanför listor?

Prova ett [eget element](TILLAGG.md#när-en-post-innehåller-ett-block)
som visar en informationsruta.

~~~text
[bazer.ruta|>
Kontrollera alltid svaret.

[code:python|>>
assert svar
<<]
<]
~~~

Med tillägget får vi ett stycke och ett kodblock i rutan. Utan
tillägget hittar Pipe fortfarande rutans slut. Byt bara namnet
`bazer.ruta` mot `raw`. Då får vi ett formfel eftersom `raw` kräver
minst två pilar. För att visa hela innehållet ordagrant behövs här
`[raw|>>>` och `<<<]` eftersom `<<]` redan ingår i exemplet.
