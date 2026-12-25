# Pipe – teknisk genomgång av prototypen

Genomgången gäller [`f22428d`](https://github.com/bazer/pipe/tree/f22428d280a38aeff638101052fd227995c301c4)
och bygger på försök den 24 december 2026. Se [återstartsplanen](../PLAN.md)
för projektets mål och [syntaxförslaget](SYNTAX.md) för de nya skrivproven.

**Pipe har en fungerande föregångare.** Versionen
[`a2161ea`](https://github.com/bazer/pipe/tree/a2161eaaeecf109032cb0fffb265c9e3c182c3fb)
från den 7 september 2019 kan läsa dokument med hakparenteser och omvandla
dem till HTML. De två följande ändringarna påbörjade en ny parser.
Arbetet stannade mitt i bytet.

## Hur språket fungerar

Samma skrivsätt används för hela block och för delar av en mening. Till
vänster om `|` står elementets namn, eventuell storlek och egenskaper.
Till höger står innehållet, som kan innehålla fler element.

```text
[h1|Hej Pipe]
[p|En [b|fet] och [i|kursiv] text.]
```

Den äldre konverteraren gav följande HTML för exemplet.

```html
<h1>Hej Pipe</h1><p>En <b>fet</b> och <i>kursiv</i> text.<br></p>
```

Även `[a url(https://example.org)|länk]`, nästlade element, listor och
explicita mellanslag med `[_]` fungerade. Den sista radbrytningen i
stycket kommer från HTML-kodaren.

Det finns en skillnad mellan programmet och språket som skissas i
[syntaxbeskrivningen](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/syntax.pipe).
Där får ett block som `h1|Hej Pipe` fortsätta till radslutet, medan
`b|Hej_världen` ska omfatta två sammanbundna ord. Den äldre läsaren
behandlar den första kortformen som vanlig text. Den använder också
mellanslag före egenskaper där utkastet anger kolon.

[Specifikationen](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/spec.pipe)
är själv skriven i Pipe. Den beskriver bland annat referenser till rubriker.
[Standardbiblioteket](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/standard.pipe)
skissar på hur man kan definiera själva rubrikelementet i Pipe.
[Grammatikfilen](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/docs/grammar.pipe)
prövar flera skrivsätt för tabeller och listor. De här filerna visar
utvecklingsidéer och har olika långt kvar till körbara exempel.

## Varför dokumentträdet är viktigt

Den äldre [läsaren](https://github.com/bazer/pipe/tree/a2161eaaeecf109032cb0fffb265c9e3c182c3fb/src/reader)
delar upp texten i symboler och bygger ett träd av `ParserNode`.
[AST](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/ast/ast.ts#L18-L49)
översätter dem till rubriker, stycken, ord, mellanslag och andra element.
Sedan kan [Writer](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/writer/writer.ts)
skriva Pipe igen eller [HtmlEncoder](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/html/htmlencoder.ts)
bygga HTML.

Koden verkar också avsedd för en textredigerare. Den kan räkna tecken i en
[markering i webbläsaren](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/html/htmldecoder.ts#L243-L284),
känna igen inklistrade HTML-fragment och [infoga innehåll vid en viss
teckenposition](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/ast/ast.ts#L86-L108).
HTML-importen är ofullständig i Node. I ett separat försök på `a2161ea`
krävdes en DOM och modulens namngivna exporter för att få
`<strong>Pipe</strong>` att bli `[b|Pipe]`. Kommandot
`pipe-html convert` kör bara riktningen Pipe till HTML.

## Var omskrivningen stannade

Omskrivningen [började den 8 oktober 2019](https://github.com/bazer/pipe/commit/86259600c27782461f81c07b26a4af00c903e588)
med en ändring av gränsen mellan läsaren och dokumentträdet. I versionen
från den 27 november gick det att återskapa tre separata problem.

1. [Lexern](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/reader/lexer.ts#L124-L160)
   läser `h1|Hej` som ett enda ord. Den missar då avgränsaren.
2. När `|` faktiskt får en egen symbol, som i `|hej`, går
   [parsern](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/reader/parser.ts#L44-L78)
   aldrig vidare förbi den. Koden som ska lägga till element saknas.
   [TextElement.create](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/src/elements/core/TextElement.ts)
   tar emot textens symboler men lämnar tillbaka ett tomt element.
3. Parsern ska nu få en lista av element och returnerar `{ Elements, Errors }`.
   `AST.decode` förväntar sig fortfarande en lista av parsernoder. Därför
   kraschar en enkel konvertering med `nodes.map is not a function`.

## Vad som gick att verifiera

Testmiljön använde Node 26.15.1, npm 11.21.3 och beroendena i respektive låsfil.

- På `a2161ea` gick TypeScript 3.6.2 igenom. Mocha rapporterade sju godkända
  tester. Två tester väntar inte på filinläsningen, så konverteraren
  kördes även direkt. Den äldre versionens exempelartikel gav 45 678 byte
  HTML med 40 stycken, 239 länkar och 43 listposter.
- På `f22428d` gav TypeScript 3.7.2 totalt 24 fel. Hela testkörningen fick
  avbrytas efter åtta sekunder. Vid separat körning med modulerna förladdade
  gick båda strömtesterna igenom och alla fem parsertester föll. De två
  [testerna av kortformer](https://github.com/bazer/pipe/blob/f22428d280a38aeff638101052fd227995c301c4/tests/parser.test.ts#L43-L67)
  förväntar sig rubriker trots att indata anger fetstil.
- I ett isolerat försök kopplades den äldre parsern med dess lexer till
  dokumentträdet och HTML-kodaren från `f22428d` i minnet. Både exemplet
  ovan och den äldre artikeln gav **exakt samma HTML, byte för byte**,
  som på `a2161ea`.
  Resultatet för båda var också oförändrat efter att `Writer` skrivit Pipe
  och läsaren läst tillbaka det. Det visar att de här delarna går att
  återanvända för den testade syntaxen. Typfelen i `f22428d` kvarstår.

## Referensprov för den nya läsaren

Börja med två fasta exempel från `a2161ea` och kontrollera både trädet och
HTML-resultatet. Behåll den äldre läsaren som referens medan den nya får
stöd för ett uttryck i taget. Ett bra första mål är att `[h1|Hej Pipe]`
och `h1|Hej Pipe` ska ge samma rubrik, och att ett ensamt `|` alltid ska
ge ett resultat eller ett fel inom begränsad tid. Därefter går det att
avgöra vilka kortformer, egenskaper och referenser som ska ingå i språket.

## Kör den äldre versionen lokalt

Kör från projektets rot i Bash med Git, tar, Node.js och npm. Klonen
behöver innehålla commit `a2161ea`. Exemplet packar upp koden i en
tillfällig katalog, installerar de låsta beroendena där och skriver ut
HTML för exemplet ”Hej Pipe” ovan. Arbetsgrenen lämnas orörd. TypeScript
körs direkt eftersom den äldre Gulp-kedjans källkartor gav fel med Node 26.

```bash
(
  set -euo pipefail
  demo=$(mktemp -d)
  trap 'rm -rf -- "$demo"' EXIT
  git archive a2161eaaeecf109032cb0fffb265c9e3c182c3fb | tar -x -C "$demo"
  cd "$demo"
  npm ci --ignore-scripts --no-audit --no-fund --legacy-peer-deps
  node_modules/.bin/tsc --outDir bin
  printf '%s\n' '[h1|Hej Pipe]' '[p|En [b|fet] och [i|kursiv] text.]' > demo.pipe
  node bin/src/cli/html.js convert demo.pipe demo.html
  cat demo.html
  printf '\n'
)
```
