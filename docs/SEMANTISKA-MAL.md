# Vad ingår i en gren eller kolumn?

**Vi har valt B för [syntaxförslaget](SYNTAX.md#semantiska-mål).**
[Standardbiblioteket](../standard.pipe) och [resepaketet](exempel/deklarationer/upprepning.pipe)
använder `target` för att beskriva **vilka förekomster som hör ihop**.
Urvalet utgår från en aktiv post eller cell i elementets
[namngivna samlingar](UPPREPNING.md). Vi behåller
[korta kommandon i paketen och prövar fyra verb internt](OPERATIONER.md).

## Två läsprov

~~~text
[ul|>
> Kläder
>> Mössa
>>> Varm mössa
>> Vantar
> Mat
>> Bröd
<]
~~~

Med markören i **Kläder** ingår de första fyra posterna. Jämför
hela tiden med startpostens nivå. Vantar ligger grundare än Varm
mössa men fortfarande djupare än Kläder. Stanna vid Mat även om
Bröd senare har nivå två. Med markören i **Mössa** ingår bara
Mössa och Varm mössa.

~~~text
[table|>
^ Tur | Tid | Plats
> Utresa | 18.00 | [a:"/kaj"|Södra kajen]
> Hemresa | | Fyren
<]
~~~

Med markören i **den tomma cellen** på sista raden ingår Tid, 18.00
och den tomma cellen. Samma urval ska fås från Tid eller 18.00 och i
[formen med en cell per källrad](exempel/tabell-celler/fore.pipe).
En rubrik är valfri. Två kolumner får heta samma sak.

## A. Ange målet direkt på upprepningen

~~~text
[repeat:items:line(">"):depth(level):subtree(branch)|>
  body:label:as(inline)
  body:details:as(blocks)
<]
~~~

~~~text
[repeat:rows:line(">"):header("^",isHeader)|>
  [repeat:cells:sameIndex(column)|>
    split:"|"
    nextLine:"|":when(syntax,cells)
    body:value:as(inline)
  <]
<]
~~~

`subtree(branch)` hämtar nivåfältet från `depth` på samma rad.
`sameIndex(column)` går över den närmast omgivande upprepningen.
Det blir kort och samlingens namn behöver bara stå på ett ställe.
Nackdelen märks om vi lägger till en nivå mellan rader och celler.
Då kan betydelsen av `column` ändras utan att dess deklaration ändras.
Dessutom hamnar redigeringsregler mitt bland reglerna för källtext.

## B. Ge en relation ett lokalt namn

Lägg en rad bredvid `content`, `view` och `command` i respektive
element. För `ul` och `ol` blir den

~~~text
target:branch:subtree(items,level)
~~~

För `table` blir den

~~~text
target:column:sameIndex(rows,cells)
~~~

| Relation | Vad värden slår upp | Resultat |
| --- | --- | --- |
| `subtree(items,level)` | Aktiv post i `items` och dess `level` | Ett intervall från posten fram till första efterföljande post på samma eller grundare nivå, eller till slutet. |
| `sameIndex(rows,cells)` | Aktiv cells position inom sin rads `cells` | Ett intervall med en cell på den positionen i varje rad i `rows`, i källordning. |

Namnen till vänster är lokala. Till höger står två relationer som
värden kan beräkna för alla paket. I [resepaketet](exempel/deklarationer/upprepning.pipe)
heter samlingen `stops` och fältet `depth`. Samma listkommando
kan få sitt `branch` genom följande rad.

~~~text
target:branch:subtree(stops,depth)
~~~

Även ett eget namn fungerar. I ett konferensprogram utgör varje
tidsperiod en rad. Föredragen ligger i spårordning. Här är ett
utdrag ur elementet.

~~~text
[content|>
  [repeat:sessions:line(">")|>
    [repeat:slots|>
      split:"|"
      body:value:as(inline)
    <]
  <]
<]
target:track:sameIndex(sessions,slots)
~~~

Anta att det går två, tre respektive två föredrag parallellt under
dagen. Vi kan markera andra spåret i alla tre perioder. För tredje
spåret saknas två träffar och `sameIndex` misslyckas.

**Ett giltigt urval räcker inte för att godkänna en ändring.**
Tabellrollen skulle neka en kolumnflytt i samma struktur eftersom
radbredderna skiljer sig. Den kräver också att `column` binder just
de samlingar som vyn använder för rader och celler. Namnet `track`
ger därmed ingen automatisk tillgång till `insertColumn`.

## C. Bygg upp urvalet steg för steg

~~~text
[target:branch|>
  take:items:at(current)
  extend:following:whileGreater(level)
<]
~~~

~~~text
[target:column|>
  [repeat:rows|>
    take:cells:at(anchorIndex)
  <]
<]
~~~

`take` tar en förekomst. `extend` fortsätter utan avbrott så länge
fältet är större än på startposten. `anchorIndex` är den aktiva
cellens position i sin egen rad, fastställd en gång **före**
`repeat`. Upprepningen samlar träffar. Den utför inga ändringar.
Om en rad saknar träff misslyckas hela urvalet.

Här kan vi också beskriva ett enklare mål genom att utelämna
`extend`. En sådan ensam post kan exempelvis användas för att
markera dess innehåll. Det vore farligt att därmed tillåta
`remove` på en förälder utan att veta vad som ska hända med barnen.
Vi behöver också bestämma vilka kombinationer av `take`, `extend`
och `repeat` som är giltiga. Jag skulle vänta med det tills vi har
ett konkret mål som B inte klarar.

## Vad återstår för rollen?

Med B går det att läsa båda bindningarna utan
att följa en slinga eller känna till omgivande indrag. Paketet behöver
ingen egen kod. Värden måste fortfarande implementera relationerna.

1. Kontrollera namnen mot `content` när paketet läses. `subtree`
   kräver en ordnad upprepning med nivåfält. `sameIndex` kräver en
   inre upprepning i varje yttre förekomst. Okända eller dubbla
   målnamn ska upptäckas även i ett tomt dokument.
2. Utgå från en entydig förekomst i en bestämd dokumentrevision.
   Använd hela modellens källordning även om vyn döljer några rader.
   En post äger sina `details`. [Kod och underlistor](exempel/nastlat/niva.pipe)
   följer med som hela block. Inga tecken i dem påverkar intervallet.
3. Kontrollera strukturen före redigering. Listans första nivå är
   ett och nivån får öka med högst ett steg. Tabellens rader måste
   vara lika breda även när den valda cellen finns i alla rader.
   En tom cell är en giltig förekomst. En saknad cell är ett fel.
4. Låt operationen bestämma vad som händer med urvalet. `move`
   till `last` i en lista stannar inom samma syskonskara. `insertItem`
   med `lastChild` använder luckan efter grenen och ökar nivån med
   ett för den nya posten. `insertColumn` med `before` använder
   luckan före varje träff. Rollen bestämmer de nya cellernas värden
   och om sista kolumnen får tas bort.
5. Kontrollera resultatet och spara alla deländringar i
   [ett ångrasteg](TILLAGG.md#samma-redigeringskontrakt). Om
   dokumentet har ändrats sedan urvalet gjordes ska gamla positioner
   aldrig användas för att skriva.

## Avgränsat prov

Kör `node --test docs/exempel/deklarationer/operationer.test.mjs`.
[Modellprovet](exempel/deklarationer/operationer.test.mjs) läser
målen ur båda paketen, jämför dem med B och använder
[relationerna](exempel/deklarationer/mal.mjs) i [operationsprovet](OPERATIONER.md).
A och C är skrivförslag. Provets objektidentiteter gäller en enda
modell i minnet. Dokumentrevisioner, skrivning och ångra återstår
i redigeraren.
