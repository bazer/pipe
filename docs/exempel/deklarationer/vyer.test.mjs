// Isolerat prov för VYMALLAR.md. Samlingarna provas i upprepning.test.mjs.
// Förekomsterna ges som modellvärden så att vi kan prova vyn utan en ny parser.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { declarations } from './deklarationer.mjs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const standard = read('../../../standard.pipe')
const info = read('info.pipe')
const notes = read('../../VYMALLAR.md')

// Valet styrs av platsen i vyn. Definitionen avgör vilka värden som är tillåtna.
const controls = new Map([
  ['heading.level', 'levelPicker'],
  ['link.target', 'address'],
  ['code.language', 'languagePicker'],
  ['callout.heading', 'text']
])

// Bara den delmängd som skrivprovet använder. Ett fast argument och en
// bindning kan ha samma värde, men bara bindningen har en redigerbar källa.
function definitions(source) {
  const result = new Map()
  const root = declarations(source)
  const elements = root.kind === 'element' ? [root] : root.children.filter(n => n.kind === 'element')
  for (const { name, children } of elements) {
    const content = children.find(n => n.kind === 'content').name
    if (!content) continue
    const fields = new Map()
    for (const property of children.filter(n => n.kind === 'property')) {
      fields.set(property.name, { optional: property.optional === 'true' })
    }
    const range = children.find(n => n.kind === 'size')?.range
    if (range) fields.set('size', { optional: false, range: range.map(Number) })
    const { name: role, kind, children: nested, ...args } = children.find(n => n.kind === 'view')
    assert(role && !nested.length)
    const slots = new Map()
    for (const [key, value] of Object.entries(args)) {
      const bound = key.endsWith('From')
      const slot = bound ? key.slice(0, -4) : key
      assert(!slots.has(slot), 'Dubbelt värde för ' + slot)
      if (bound) {
        assert(fields.has(value), 'Okänt fält ' + value)
        const control = controls.get(role + '.' + slot)
        assert(control, 'Okänd bindning ' + slot)
        slots.set(slot, { key: value, control, ...fields.get(value) })
      } else slots.set(slot, { value })
    }
    assert(!result.has(name))
    result.set(name, { role, content, slots })
  }
  return result
}

function bind(definition, values = {}, body, placement = 'inline') {
  const { role, content, slots } = definition
  const view = { role, placement, fields: {}, args: {} }
  for (const [slot, binding] of slots) {
    if (binding.key) {
      const value = values[binding.key]
      assert(binding.optional || value !== undefined, 'Saknat värde ' + binding.key)
      if (binding.range) {
        const [min, max] = binding.range
        assert(Number.isInteger(value) && min <= value && value <= max, 'Fel nivå')
      }
      view.fields[slot] = { owner: values, ...binding }
      view.args[slot] = value
    } else view.args[slot] = binding.value
  }
  if (content === 'empty') assert.equal(body, undefined)
  else {
    if (content === 'literal') assert.equal(typeof body, 'string')
    else {
      assert(['inline', 'blocks'].includes(content) && Array.isArray(body))
      for (const child of body) {
        assert.equal(typeof child === 'string' ? 'inline' : child.placement,
          content === 'blocks' ? 'block' : 'inline')
      }
    }
    view.body = body
  }
  return view
}

const std = definitions(standard)
const warning = definitions(info).get('varning')
const inline = (name, body, props) => bind(std.get(name), props, body)
const block = (name, body, props) => bind(std.get(name), props, body, 'block')
const phrase = ['södra ', inline('b', ['kajen'])]
const link = inline('a', phrase, { url: '/karta' })
const paragraph = block('p', ['Utresa från ', link, '.'])

// Målen får se roller och bundna värden. De känner inte till paketens namn
// på element eller egenskaper. Ett ordagrant innehåll passerar textfunktionen.
function render(node, target) {
  if (typeof node === 'string') return target.textValue(node)
  const body = Array.isArray(node.body) ? node.body.map(n => render(n, target)).join('')
    : node.body === undefined ? undefined : target.textValue(node.body)
  return target[node.role](body, node.args, node.placement)
}

const keep = value => value
const plain = {
  textValue: keep,
  paragraph: keep,
  heading: keep,
  strong: keep,
  emphasis: keep,
  link: (body, { target }) => body + ' (' + target + ')',
  lineBreak: () => '\n',
  nonBreakingSpace: () => '\u00a0',
  text: keep,
  code: keep,
  callout: (body, { heading, tone }) => {
    const label = tone === 'warning' ? 'Varning' : tone
    return '[' + label + (heading === undefined ? '' : ': ' + heading) + ']\n' + body
  }
}

test('De nio enkla standardelementen och varningen kan återges som text', () => {
  assert.equal(std.size, 9)
  for (const [, row] of (standard + info).matchAll(/^ *(view:.*)$/gm)) assert(notes.includes(row))
  const title = block('h', ['Resan till fyren'], { size: 2 })
  assert.equal(title.args.level, 2)
  assert.equal(title.fields.level.key, 'size')
  assert.equal(render(title, plain), 'Resan till fyren')
  const p = block('p', [...paragraph.body, inline('n'), 'Gå ', inline('i', ['minst']),
    ' 12', inline('_'), 'm. Jämför ', inline('raw', '[n]'), ' med ', inline('code', 'a < b'), '.'])
  const box = bind(warning, { title: 'Viktigt' }, [p], 'block')
  assert.equal(render(box, plain),
    '[Varning: Viktigt]\nUtresa från södra kajen (/karta).\nGå minst 12\u00a0m. Jämför [n] med a < b.')
})

test('Rutan binder bara sin egen rubrik. En saknad rubrik har kvar en plats', () => {
  const renamed = definitions(info.replaceAll('title', 'caption')).get('varning')
  const props = { caption: 'Viktigt' }
  const box = bind(renamed, props, [paragraph], 'block')
  assert.equal(box.fields.heading.owner, props)
  assert.equal(box.fields.heading.key, 'caption')
  assert.equal(box.fields.tone, undefined)
  assert.equal(render(box, plain), render(bind(warning, { title: 'Viktigt' }, [paragraph], 'block'), plain))
  const absent = bind(renamed, {}, [], 'block')
  assert.equal(absent.fields.heading.key, 'caption')
  assert.equal(absent.fields.heading.control, 'text')
  assert.equal(absent.args.heading, undefined)
  assert.equal(bind(renamed, { caption: '' }, [], 'block').args.heading, '')
})

test('Kontrollen följer rollen och möjligheten att ta bort ett värde följer definitionen', () => {
  const level = block('h', [], { size: 2 }).fields.level
  const address = link.fields.target
  const language = block('code', '').fields.language
  const heading = bind(warning, {}, [], 'block').fields.heading
  assert.deepEqual([level, address, language, heading].map(f => [f.control, f.optional]), [
    ['levelPicker', false], ['address', false], ['languagePicker', true], ['text', true]
  ])
  assert.deepEqual(level.range, [1, 6])
  assert.throws(() => block('h', [], { size: 7 }), /Fel nivå/)
  assert.throws(() => inline('a', phrase), /Saknat värde url/)
  const required = definitions(info.replace('optional(true)', 'optional(false)')).get('varning')
  const field = bind(required, { title: 'Viktigt' }, [], 'block').fields.heading
  assert.equal(field.control, heading.control)
  assert.equal(field.optional, false)
})

test('En regel för länkar gäller även inne i varningen. En annan export förblir orörd', () => {
  const box = bind(warning, { title: 'Viktigt' }, [paragraph], 'block')
  const before = render(box, plain)
  const labels = { ...plain, link: body => body, strong: body => '*' + body + '*' }
  assert.equal(render(box, labels), '[Varning: Viktigt]\nUtresa från södra *kajen*.')
  assert.equal(render(box, plain), before)
  assert.equal(link.fields.target.key, 'url')
  assert.equal(link.body, phrase)
})

test('Tipsrutan i förslaget återanvänder samma roll med ett annat fält', () => {
  const [sample] = notes.match(/\[element:tips\|>[\s\S]+?\n<\]/)
  const tips = definitions(sample).get('tips')
  const box = bind(tips, { caption: 'Packning' }, [paragraph], 'block')
  assert.equal(box.role, warning.role)
  assert.equal(box.fields.heading.key, 'caption')
  assert.equal(render(box, plain), '[tip: Packning]\nUtresa från södra kajen (/karta).')
})

test('Ordagranna tecken bevaras i båda placeringarna och kodas en gång för HTML', () => {
  const sample = '  [b|Södra kajen] < &'
  const htmlText = { ...plain, textValue: s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;') }
  for (const create of [inline, block]) {
    const code = create('code', sample, { language: 'js' })
    assert.equal(code.args.language, 'js')
    assert.equal(create('code', sample).fields.language.key, 'language')
    for (const node of [create('raw', sample), code]) {
      assert.equal(render(node, plain), sample)
      assert.equal(render(node, htmlText), '  [b|Södra kajen] &lt; &amp;')
    }
  }
})

test('Tomt stycke skiljs från radbyte. Felaktiga bindningar och innehåll upptäcks', () => {
  assert.deepEqual(block('p', []).body, [])
  assert(!('body' in inline('n')))
  assert.throws(() => inline('n', []))
  assert.throws(() => inline('raw', [link]))
  assert.throws(() => bind(warning, {}, [link], 'block'))
  assert.throws(() => definitions(info.replace('From(title)', 'From(caption)')), /Okänt fält/)
  assert.throws(() => definitions(info.replace('tone(warning)', 'tone(warning):tone(tip)')), /Dubbelt/)
})
