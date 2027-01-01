# Fyra operationer för redigering

**Vald riktning är B och C.** Behåll de korta rolloperationerna i
[standardbiblioteket](../standard.pipe) enligt [beslutet om kommandon](KOMMANDON.md).
Pröva de fyra verben internt. Paketen beskriver
[en gren och en kolumn](SYNTAX.md#semantiska-mål) med `target`.
De generella `run`-raderna nedan är fortfarande diskussionsunderlag.

**Hur mycket kan vi återanvända bakom ett kommando?** Börja med
”Flytta sist”. I [packlistan](exempel/lista/fore.pipe) ska ”Varma kläder”
flytta med ”Mössa” och ”Vantar”. I [tidtabellen](exempel/tabell/fore.pipe)
ska ”Tid” flytta med båda tidsvärdena, även det tomma. En flytt av den
markerade raden eller cellen skulle ge fel resultat i båda fallen.

## A. Arbeta direkt med namngivna platser

Låt paketet ange en samling i `content` eller ett värde på elementet.
Varje rad här är ett eget kommando med en enda `run`.

~~~text
run:insert:into(items):at(after)
run:remove:from(items)
run:move:from(items):at(last)
run:set:property(url):valueFrom(address)
~~~

Detta räcker för en enkel följd av oberoende poster. Men `items` är
en platt följd med nivåer. Om bara ”Varma kläder” flyttas får dess
underposter en annan förälder. Och `cells` finns en gång per rad.
Att ta bort en cell ur en enda rad bryter tabellens krav på samma
radbredd. Jag skulle undvika att låta paketet självt räkna ut alla
berörda intervall.

## B. Låt rollen erbjuda begripliga mål

Behåll de fyra verben och låt den aktiva rollen ange vilka enheter
som kan redigeras. `target` väljer en sådan enhet. `field` väljer
ett enskilt bundet värde i vyn. Tillåt exakt ett av dem.

| Verb | Betydelse | Exempel på vad rollen behöver kontrollera |
| --- | --- | --- |
| `insert` | Skapa en ny förekomst på en bestämd plats. | Kan en ny post få rätt nivå? Har en namngiven kolumn en rubrikrad? |
| `remove` | Ta bort hela målet eller utelämna ett valfritt fält. | Finns det beroende barn? Är fältet obligatoriskt? |
| `move` | Flytta befintligt innehåll med bibehållen identitet. | Ligger destinationen i den egna grenen? Har alla rader den aktuella kolumnen? |
| `set` | Ge ett bundet fält ett nytt värde. | Är typen och värdet giltiga? Vilken källform användes tidigare? |

### Lista

~~~text
run:insert:target(item):at(lastChild):textFrom(text)
run:remove:target(branch)
run:move:target(branch):at(last)
run:move:target(branch):to(previousSibling):at(lastChild)
~~~

`item` betyder en ny post vid infogning. `branch` omfattar aktuell
post, dess `details` och alla underposter med egna block.
`last` betyder sist bland syskonen. `lastChild` utan `to` utgår från
den aktiva posten. Med `to(previousSibling)` blir föregående syskon
ny förälder. För första syskonet är åtgärden otillgänglig.

Den sista raden är samma åtgärd som `indentBranch`. I källtexten
kan hela flytten ibland utföras genom att bara öka markörernas längd.
Ett direkt `set` på postens nivå vore riskabelt eftersom även barnens
nivåer måste följa med.

### Tabell

~~~text
run:insert:target(column):at(before):headingFrom(title)
run:remove:target(column)
run:move:target(column):at(last)
~~~

`column` är en härledd enhet. I ett rutnät med tre rader omfattar
den tre celler. `before` utgår från den aktiva kolumnen och `last`
avser tabellens sista kolumn. Rubrikraden följer med vid flytt.
Kontrollera hela rutnätet före ändringen. I detta försök stoppas
borttagning av sista kvarvarande kolumnen så att valet att radera
hela tabellen blir uttryckligt.

Flytta kolumnen ”Tid” sist. Ursprungliga länkar och tomma celler
måste gå att känna igen efteråt.

~~~diff
-^ Tur | Tid | Plats
-> Utresa | 18.00 | [a:"/kaj"|Södra kajen]
-> Hemresa | | Fyren
+^ Tur | Plats | Tid
+> Utresa | [a:"/kaj"|Södra kajen] | 18.00
+> Hemresa | Fyren |
~~~

I [formen med en cell per rad](exempel/tabell-celler/fore.pipe) flyttas
i stället raderna `| Tid`, `| 18.00` och `|` inom respektive tabellrad.
Samma `move` och samma ångrasteg gäller för båda skrivsätten.

### Egenskaper

~~~text
run:set:field(target):valueFrom(address)
run:set:field(language):value("ts")
run:remove:field(language)
~~~

På en länk följer `field(target)` bindningen `targetFrom(url)`. I ett
annat paket kan samma roll binda målet till `href`. Byt målet i
`[a:"/karta"|södra [b|kajen]]` och `[a:url("/karta")|södra [b|kajen]]`.
Endast adressen ska ändras i respektive form. Ett obligatoriskt mål
kan aldrig tas bort. `unwrap` behövs för att ta bort själva länken
och låta den formaterade texten ligga kvar.

`set` kan fylla i ett tidigare utelämnat valfritt värde. En tom
sträng och en borttagen egenskap är olika saker. Begränsa `set` till
värdefält. Att ersätta en formaterad `body` med en sträng skulle kunna
radera länkar, formatering och okända element.

## C. Behåll de korta kommandona och dela implementation

Behåll `run:insertColumn:side(before):headingFrom(title)` i paketet.
Prova B som ett gemensamt sätt för värden att beskriva den begärda
ändringen. En författare behöver då bara lära sig ett skrivsätt.

| Dagens operation | Möjlig intern ändring |
| --- | --- |
| `insertItem:at(lastChild)` | `insert` av en post som sista barn |
| `insertColumn:side(before)` | `insert` av en kolumn före den aktiva |
| `indentBranch` | `move` av en gren till föregående syskons sista barn |
| `unset:property(language)` | `remove` av bindningen för kodspråkets värde i dokumentet |
| Ändra länkmål via adressfältet | `set` av länkens bundna mål |

Låt rollen lösa upp målet mot en viss dokumentrevision och kontrollera
att ändringen är tillåten. En gren ger ett sammanhängande intervall
och en kolumn ger ett intervall per rad. Samma flytt kan sedan användas
för varje berörd följd. Skrivaren känner till markörer, mellanrum och
avgränsare. En enda `run` kan därför ge flera lokala källändringar
i [en transaktion](TILLAGG.md#samma-redigeringskontrakt).

**Gränsen för de fyra verben.** `splitItem` måste dela formaterad text
vid markören. `unwrap` måste bevara barnens giltighet. `nextCell`
flyttar bara markeringen. Behåll särskilda kommandon för dessa fall.
Ett paket kan [namnge egna mål](SEMANTISKA-MAL.md#b-ge-en-relation-ett-lokalt-namn)
med `subtree` och `sameIndex`. Rollen avgör vilka operationer som
kan använda dem.

## Avgränsat prov

Kör `node --test docs/exempel/deklarationer/operationer.test.mjs`.
[Provet](exempel/deklarationer/operationer.test.mjs) läser raderna i B
och prövar fyra verb på modellvärden. Jämför grenflytten med
[packlistans facit](exempel/lista/efter.pipe) och kolumnflytten med
diffen ovan. Det är ett försök med utvalda mål. Källintervall,
fullständig tolkning, markeringar och ångra återstår i redigeraren.
