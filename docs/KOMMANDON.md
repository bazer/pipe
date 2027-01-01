# Deklarativa redigeringskommandon

**A och B ingår i [syntaxförslaget](SYNTAX.md#redigeringskommandon).**
`action` gör ett kommando tillgängligt och `command` ger en operation
ett eget namn och argument. C är ett separat försök. I
[generella operationer](OPERATIONER.md) undersöker vi hur flera
kommandon kan återanvända samma ändringar av modellen.

## A. Koppla en åtgärd till en plats

Här är de tre tangentbindningarna ur `editor` i båda listorna i
[standardbiblioteket](../standard.pipe). Där finns även en åtgärd
för `addChild`.

~~~text
[editor|>
  action:splitItem:in(label):key(Enter):label("Dela post")
  action:indentBranch:in(label):key(Tab):label("Gör till underpost")
  action:outdentBranch:in(label):key("Shift+Tab"):label("Flytta upp en nivå")
<]
~~~

`in(label)` syftar på listrollens redigerbara plats. I
[resepaketet](exempel/deklarationer/upprepning.pipe) är den bunden
till `place`. Samma åtgärder kan användas i båda paketen.
`key` föreslår en tangent i den aktuella vyn. Värden kan visa samma
kommando i en meny, på en pekskärm eller med användarens eget kortkommando.

| Markör | Händelse | Föreslaget resultat |
| --- | --- | --- |
| I postens `label` | Enter | Dela vid markören. Den första posten behåller sina detaljer och underposter. Den andra blir ett syskon efter grenen. |
| I postens `label` | Skift+Enter | Infoga `[n]` i texten enligt det vanliga inline-kommandot. |
| I andra postens `label` | Tab | Gör hela grenen till sista barn under föregående syskon. |
| I första postens `label` | Tab | Inget föregående syskon finns. Låt fokus gå vidare. |
| I Pythonkod i `details` | Enter eller Tab | Låt kodytan hantera tangenten. Listan får inget kommando. |
| I en tabellcell | Tab | Gå till nästa cell. Vid sista cellen kan fokus lämna tabellen. |

Låt den aktiva redigeringsytan avgöra vilken roll som får tolka en
tangent. Ett barnblock har en egen yta. En markör i fetstil inuti
postens text tillhör fortfarande `label`. En tangent som inte används
ska få sitt vanliga beteende. Ge användaren en väg att lämna ytan med
tangentbordet. Rapportera två konkurrerande bindningar i samma läge.

**Prova i [instruktionen](exempel/nastlat/fore.pipe).** Ställ markören
i ”Kontrollera svaret” och tryck Tab. [Facit](exempel/nastlat/niva.pipe)
skiljer sig på en enda rad.

~~~diff
-> Kontrollera svaret
+>> Kontrollera svaret
~~~

Här väljer paketet bland operationer som rollen redan stöder. En meny
och en tangent använder samma kontroll av om åtgärden är möjlig.

## B. Ge en operation ett namn och argument

Ett paket för tidtabeller kan erbjuda en kolumn för spår. Lägg
deklarationerna inuti paketets elementdefinition. `command` beskriver
ändringen. `editor` väljer var den ska vara tillgänglig.

~~~text
[command:addTrack|>
  run:insertColumn:side(before):heading("Spår")
<]
~~~

~~~text
[editor|>
  action:addTrack:in(cell):label("Infoga spårkolumn")
<]
~~~

Ställ markören i kolumnen ”Plats”, på vilken rad som helst.
`in(cell)` gäller när en cell är aktiv. `before` avser den aktuella
kolumnen. Rollen `table` kontrollerar
radbredden och skapar en cell per rad. I den befintliga rubrikraden
blir värdet ”Spår”. Övriga celler blir tomma. Saknas en rubrikrad
är kommandot med `heading` otillgängligt. Förklara varför. Standardens
`insertEmptyColumn` kan fortfarande infoga en tom kolumn.

~~~diff
-^ Tur | Tid | Plats
-> Utresa | 18.00 | [a:"/kaj"|Södra kajen]
-> Hemresa | | Fyren
+^ Tur | Tid | Spår | Plats
+> Utresa | 18.00 | | [a:"/kaj"|Södra kajen]
+> Hemresa | | | Fyren
~~~

I [formen med en cell per rad](exempel/tabell-celler/fore.pipe)
infogas `| Spår` före `| Plats` och en ensam `|` före varje plats.
Båda formerna använder exakt samma deklaration. Låt markören följa
med till den nya cellen på den rad där kommandot startades.

I `standard.pipe` samlar en dialog in rubriken för `insertNamedColumn`.

~~~text
[command:insertNamedColumn|>
  input:title:type(string):label("Kolumnrubrik")
  run:insertColumn:side(before):headingFrom(title)
<]
~~~

`title` är lokalt för anropet. `headingFrom(title)` använder samma
bindningsidé som i vymallarna. Skriv in `A | B`. Det ska bli en
rubrikcell i båda formerna. Värden skyddar lodstrecket där det behövs.
Avbryt ger ingen ändring. Om dokumentet ändras medan dialogen är öppen
måste målet kontrolleras på nytt innan något skrivs.

Listornas `addChild` använder `textFrom(text)` för att be om posttexten.
Här är ett motsvarande kommando för en instruktion med en fast text.

~~~text
[command:addCheck|>
  run:insertItem:at(lastChild):text("Kontrollera svaret")
<]
~~~

`lastChild` placerar den nya posten efter alla befintliga underposter
och tillhörande block, före nästa syskon. `text` är vanlig text.
Rollens skrivare skyddar Pipe-tecken och räknar ut rätt antal `>`.

## C. Kombinera flera operationer (separat försök)

Anta att en instruktion ofta behöver ett kontrollsteg med ett tomt
Pythonblock. En följd av operationer kan uttrycka det direkt.

~~~text
[command:addPythonCheck|>
  run:insertItem:at(lastChild):text("Kontrollera svaret")
  run:insertBlock:in(details):element(code):language(python)
  run:focus:in(body)
<]
~~~

Varje steg tar emot föregående stegs resultat som sitt aktuella mål.
Den nya posten blir mål för `insertBlock`. Det nya kodblocket blir mål
för `focus`. Markören hamnar i dess tomma `body` efter godkänd ändring.

~~~diff
 > Hämta data
+>> Kontrollera svaret
+[code:python|>>
+<<]
 > Spara resultatet
~~~

Detta kräver att värden kan planera alla steg före skrivning. Om
`details` saknas eller om `code` inte är tillåtet där, ska inget steg
sparas. Ångra återställer både källtecken och markering i ett steg.
Jag skulle begränsa ett första försök till en rak följd av namngivna
operationer. Ingen egen kod, rekursion eller allmän villkorssyntax.

## Vad ska värden garantera?

1. Slå upp kommandot på det aktuella elementet och dess roll.
   En lokal deklaration med samma namn som en rolloperation är ett fel. Ett
   paket får bara namnge operationer som värden erbjuder. Ett okänt
   namn ger ett fel på deklarationen. Dokumentet får inte installera
   kod, ta över globala tangenter eller ange godtyckliga källpositioner.
2. Kontrollera argument och platsnamn mot rollens kontrakt redan när
   paketet läses. Kontrollera dessutom markering, dokumentrevision
   och den aktuella strukturens giltighet vid anropet.
3. Be rollen planera en modelländring. En kolumn är en enda operation.
   `repeat:rows` beskriver innehåll och visning. Att skriva en egen
   slinga för kolumnändringen skulle göra varje paket ansvarigt för
   att hålla tabellen rektangulär.
4. Låt skrivaren använda källans befintliga form. Kontrollera
   intervallen, läs om resultatet och jämför med den avsedda modellen
   enligt [redigeringskontraktet](TILLAGG.md#samma-redigeringskontrakt).
   Spara allt tillsammans eller lämna originalet orört.

## Avgränsat prov

Kör `node --test docs/exempel/deklarationer/upprepning.test.mjs`.
Provet läser standardbibliotekets åtgärder och kommandon och jämför
en angiven kolumnrubrik med spårkommandot i båda tabellformerna.
Det planerar också kontrollsteget i B och C på en kopia av listan.
Om steg två i C nekas ska originalet vara orört.
Dialogen, den riktiga redigerarens fokus, sparande och ångrahistorik
återstår att prova. Testet stöder bara operationerna i exemplen.
