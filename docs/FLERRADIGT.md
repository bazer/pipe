# Ett gemensamt sätt att skriva block

**Beslut för syntaxförslaget.** En pil (`|>` och `<]`) tillåter
nästling. Två eller fler (`|>>` och `<<]`) ger ordagrant innehåll. [Regeln för gränserna](SYNTAX.md#block-med-egna-gränser)
gäller även när läsaren saknar stöd för elementet. [Skrivprov 6 och 7](SKRIVPROV.md#6-ordagrann-text)
använder formen för `raw` och `code`. Listor, tabeller och [tillägg](TILLAGG.md)
är fortsatta försök med innehållet mellan gränserna.

## En utflykt i tre block

~~~text
h1|Kvällstur till fyren

[ul|>
> Ficklampa
> Varma kläder
>> Mössa
>> Vantar
> Vatten
<]

[table|>
^ Tur | Tid | Plats
> Utresa | 18.00 | Södra kajen
> Hemresa | 22.00 | Fyren
<]

Läs första avgången med [code:js|turer[0]|].

[code:js|>>
const första = turer[0];
console.log(första.tid);
<<]
~~~

Ögat kan följa vänstermarginalen. `[` börjar en deklaration och pilarna
visar vilken slutrad som hör till den. I listan och tabellen börjar
även varje ny post med `>`. I kodblocket tillhör varje tecken koden.

[Den gamla grammatiken](grammar.pipe#L14-L32) prövade både `ul|>`
och `[ul|>`. I [kodexemplet](grammar.pipe#L73-L83) stod `:]` sist.
Här står `<<]` sist i kodblocket. Den inledande hakparentesen
gör öppningen lätt att känna igen även när elementets namn är obekant.

## Är en rad ett block?

Samma uttryck kan ha två olika uppgifter i dokumentet.

~~~text
Skriv [code|turer[0]|] för att välja första turen.

[code|>>
turer[0]
<<]
~~~

Den första förekomsten är en del av en mening. Den andra ska kunna
flyttas som ett eget block. Lägg till en rad i blocket. Bara den nya
raden ska synas i diffen.

~~~diff
 [code|>>
 turer[0]
+turer[1]
 <<]
~~~

Det går också att skriva `[code|turer[0]|]` ensamt på en rad.
Det blir ett stycke med kod i löptext. När ett block blir tomt står
öppning och avslutning kvar på var sin rad. Båda valen är stabila när
innehållet ändras.

## En regel för gränserna

Följ [pilarna](SYNTAX.md#block-med-egna-gränser) från varje öppning
till dess slutrad. I ett strukturerat block avgränsar Pipe först
eventuella barnblock. I ett ordagrant block söker Pipe bara dess egen
slutrad. Samma regel gäller även när ett tillägg saknas.

~~~text
[code:pipe|>>
[ul|>
> Ficklampa
> Vatten
<]
<<]
~~~

Listan syns här som fyra rader kod. `<]` är den sista kodraden.
Om själva exemplet innehåller en rad med `<<]` får kodblocket i stället
`|>>>` och `<<<]`. Se [skrivprov 7](SKRIVPROV.md#7-kod).

En ensam rad med `|]` avslutar aldrig ett block. Vid en saknad
avslutare bevaras det osäkra området i källäge. En tomrad eller en
rad som börjar med `h2|` är lika gärna en del av exemplet.

## Vad gör elementet med innehållet?

I [list- och tabellproven](LISTOR-TABELLER.md) avgör elementet om `>`
inleder en post eller en datarad. Med [fri nästling](FRI-NASTLING.md)
får listan redan avgränsade barnblock och bestämmer vilken post de
hör till. I [tilläggsprovet](TILLAGG.md) prövar vi hur ett okänt block
bevaras även när det innehåller en egen rad `<]`.
