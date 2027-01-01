// Modellprov för förslaget i OPERATIONER.md. Inga ändringar av dokument på disk.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { declarations } from './deklarationer.mjs'
import { bindTarget, bindTargets } from './mal.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const standard = declarations(read('../../../standard.pipe'))
const notes = read('../../OPERATIONER.md')
const proposals = notes.split('## B.')[1].split('## C.')[0]
const runs = [...proposals.matchAll(/^run:.*$/gm)].map(m => declarations(m[0]))
const operation = (verb, target, at) =>
  runs.find(op => op.name === verb && op.target === target && op.at === at)

const cases = read('../../SEMANTISKA-MAL.md')
const targets = cases.split('## B.')[1].split('## C.')[0]
const examples = [...targets.matchAll(/^target:.*$/gm)].map(m => declarations(m[0]))
const element = (name, pkg = standard) => pkg.children.find(n => n.kind === 'element' && n.name === name)
const etapper = element('etapper', declarations(read('upprepning.pipe')))
const selectBranch = bindTargets(element('ul')).get('branch')
const selectColumn = bindTargets(element('table')).get('column')

// En följd kan vara listans poster eller en enskild tabellrads celler.
// Alla index avser originalet. Flytten återanvänder befintliga objekt.
function edit(sequence, verb, { start, end = start + 1, destination, entry }) {
  const copy = sequence.slice()
  if (verb === 'insert') {
    copy.splice(start, 0, entry)
  } else {
    assert(start >= 0 && start < end && end <= copy.length)
    const part = copy.splice(start, end - start)
    if (verb === 'move') {
      assert(destination <= start || destination >= end, 'Mål i egen gren')
      copy.splice(destination <= start ? destination : destination - part.length, 0, ...part)
    } else assert.equal(verb, 'remove')
  }
  return copy
}

function list(items, index, op, args = {}) {
  const level = items[index].level
  const [{ start, end }] = selectBranch({ items }, items[index])
  if (op.target === 'item') {
    assert.equal(op.at, 'lastChild')
    return edit(items, op.name, {
      start: end, entry: { level: level + 1, label: args[op.textFrom], details: [] }
    })
  }
  assert.equal(op.target, 'branch')
  if (op.to === 'previousSibling') {
    let prev = start - 1
    while (prev >= 0 && items[prev].level > level) prev--
    assert(prev >= 0 && items[prev].level === level, 'Inget föregående syskon')
    // Ordningen är redan rätt. Bara nivåerna i den flyttade grenen ändras.
    return items.map((item, i) => i >= start && i < end ? { ...item, level: item.level + 1 } : item)
  }
  let destination = end
  while (destination < items.length && items[destination].level >= level) destination++
  return edit(items, op.name, { start, end, destination })
}

function table(rows, anchor, op, args = {}) {
  assert.equal(op.target, 'column')
  // Rollen kräver ett komplett rutnät även när just den valda kolumnen är hel.
  const width = rows[0]?.cells.length
  assert(width > 0, 'Fel radbredd')
  for (const row of rows) {
    assert(row.cells.length === width, 'Fel radbredd')
    for (const cell of row.cells) assert(cell && typeof cell === 'object', 'Saknad cell')
  }
  const spans = selectColumn({ rows }, anchor)
  assert(op.name !== 'remove' || width > 1, 'Sista kolumnen')
  if (op.headingFrom) assert(rows[0].header && Object.hasOwn(args, op.headingFrom), 'Rubrik saknas')
  return spans.map(({ sequence, start, end }, i) => ({
    ...rows[i],
    cells: edit(sequence, op.name, {
      start, end, destination: width,
      entry: { value: rows[i].header ? args[op.headingFrom] : '' }
    })
  }))
}

function field(element, values, op, args = {}) {
  const def = standard.children.find(n => n.kind === 'element' && n.name === element)
  const view = def.children.find(n => n.kind === 'view')
  const key = view[op.field + 'From']
  const prop = def.children.find(n => n.kind === 'property' && n.name === key)
  assert(prop, 'Obundet fält')
  const copy = { ...values }
  if (op.name === 'remove') {
    assert(prop.optional === 'true', 'Obligatoriskt fält')
    delete copy[key]
  } else {
    assert.equal(op.name, 'set')
    const value = op.valueFrom ? args[op.valueFrom] : op.value
    assert(typeof value === 'string' && value.length >= Number(prop.minLength ?? 0), 'Ogiltigt värde')
    copy[key] = value
  }
  return copy
}

test('Paketen har samma mål som i B och kontrolleras även utan modelldata', () => {
  const [branch, column, travel] = examples
  for (const [def, example] of [
    [element('ul'), branch], [element('ol'), branch], [element('table'), column], [etapper, travel]
  ]) {
    assert.deepEqual(def.children.filter(n => n.kind === 'target'), [example])
  }
  const source = etapper.children.find(n => n.kind === 'content')
  assert.throws(() => bindTarget(branch, source), /Okänd samling/)
  assert.throws(() => bindTarget(declarations('target:branch:subtree(stops,level)'), source), /nivåfält/)
  assert.throws(() => bindTarget(declarations('target:track:sameIndex(stops,place)'), source), /inre samling/)
  assert.throws(() => bindTarget(declarations('target:branch:unknown(stops,depth)'), source), /Okänd relation/)
  assert.throws(() => bindTargets({ children: [...etapper.children, travel] }), /dubbelt målnamn/)
})

test('Grenen jämför med startposten och slutar före nästa post på samma eller grundare nivå', () => {
  const body = cases.split('[ul|>\n')[1].split('\n<]')[0]
  const items = body.split('\n').map(line => {
    const [, marker, label] = line.match(/^(>+) (.*)$/)
    return { level: marker.length, label }
  })
  const select = bindTargets(element('ol')).get('branch')
  const labels = index => select({ items }, items[index])
    .flatMap(({ sequence, start, end }) => sequence.slice(start, end).map(item => item.label))
  assert.deepEqual(labels(0), ['Kläder', 'Mössa', 'Varm mössa', 'Vantar'])
  assert.deepEqual(labels(1), ['Mössa', 'Varm mössa'])
  assert.deepEqual(labels(3), ['Vantar'])
  assert.deepEqual(labels(4), ['Mat', 'Bröd'])
  assert.deepEqual(labels(5), ['Bröd'])
  const moved = list(items, 1, operation('move', 'branch', 'last'))
  assert.deepEqual(moved.map(item => item.label), ['Kläder', 'Vantar', 'Mössa', 'Varm mössa', 'Mat', 'Bröd'])
})

test('Resepaketets stops och depth ger samma gren med egna block och upprepade namn', () => {
  const select = bindTargets(etapper).get('branch')
  const stops = [
    { depth: 1, place: 'Kajen' },
    { depth: 1, place: 'Kajen', notes: ['[code|>>\n> Text\n<<]'] },
    { depth: 2, place: 'Fyren' }
  ]
  const [span] = select({ stops }, stops[1])
  assert.equal(span.sequence, stops)
  assert.deepEqual([span.start, span.end], [1, 3])
  assert.throws(() => select({ stops: [stops[0], { depth: 3 }] }, stops[0]), /nivå/)
})

test('Ett spår i ett schema väljs efter position även utan rubriker och med likadana värden', () => {
  const schema = declarations(targets.match(/\[content\|>\n[\s\S]+?\n<\]/)[0])
  const track = examples.find(n => n.name === 'track')
  const select = bindTarget(track, schema)
  const sessions = [1, 2, 3].map(() => ({ slots: [{ value: '' }, { value: '' }] }))
  const extra = { value: 'Extrainsatt' }
  sessions[1].slots.push(extra)
  for (const active of sessions) {
    const spans = select({ sessions }, active.slots[1])
    assert.equal(spans.length, 3)
    for (const [i, span] of spans.entries()) {
      assert.equal(span.sequence[span.start], sessions[i].slots[1])
      assert.equal(span.end, span.start + 1)
    }
  }
  assert.throws(() => select({ sessions }, extra), /samma position/)
  assert.throws(() => select({ sessions }, { value: '' }), /saknas/)
  assert.throws(() => select({ sessions: [sessions[0], sessions[0]] }, sessions[0].slots[1]), /Tvetydig/)
})

test('Olika radbredd eller saknad cell stoppar hela ändringen även om första kolumnen finns', () => {
  const first = { value: 'A' }
  const remove = operation('remove', 'column')
  const rows = [{ cells: [first, { value: '' }] }, { cells: [{ value: 'B' }] }]
  assert.equal(selectColumn({ rows }, first).length, 2)
  assert.throws(() => table(rows, first, remove), /radbredd/)
  rows[1].cells.length = 2
  assert.throws(() => table(rows, first, remove), /Saknad cell/)
  assert.equal(rows[0].cells[0], first)
  assert.equal(rows[0].cells.length, 2)
})

test('Flytta hela grenen sist bland syskonen med befintliga poster', () => {
  const before = read('../lista/fore.pipe')
  const body = before.split('[ul|>\n')[1].split('\n<]')[0]
  const posts = body.split('\n').map(line => {
    const [, marker, label] = line.match(/^(>+) (.*)$/)
    return { level: marker.length, label, details: [] }
  })
  const moved = list(posts, 1, operation('move', 'branch', 'last'))
  const output = moved.map(p => '>'.repeat(p.level) + ' ' + p.label).join('\n')
  assert.equal(before.replace(body, output), read('../lista/efter.pipe'))
  assert.equal(moved.at(-1), posts[3])
  assert.deepEqual(list(posts, 1, operation('remove', 'branch')), [posts[0], ...posts.slice(4)])
  assert.throws(() => edit(posts, 'move', { start: 1, end: 4, destination: 2 }), /egen gren/)
})

test('En ny underpost placeras efter befintliga barn. Indrag bevarar kod och ordning', () => {
  const posts = [{ level: 1 }, { level: 1, details: ['[code:js|>>\nx\n<<]'] }, { level: 2 }, { level: 1 }]
  const added = list(posts, 1, operation('insert', 'item', 'lastChild'), { text: 'Kontrollera' })
  assert.deepEqual(added[3], { level: 2, label: 'Kontrollera', details: [] })
  const indent = operation('move', 'branch', 'lastChild')
  const moved = list(posts, 1, indent)
  assert.deepEqual(moved.map(p => p.level), [1, 2, 3, 1])
  assert.equal(moved[1].details, posts[1].details)
  assert.throws(() => list(posts, 0, indent), /syskon/)
})

test('En kolumn flyttas som en enhet i båda tabellformerna, även med en tom cell', () => {
  const rows = [
    ['Tur', 'Tid', 'Plats'],
    ['Utresa', '18.00', '[a:"/kaj"|Södra kajen]'],
    ['Hemresa', '', 'Fyren']
  ].map((values, i) => ({ header: i === 0, cells: values.map(value => ({ value })) }))
  const compact = grid => grid.map(row => {
    const parts = [row.header ? '^' : '>']
    for (const [i, cell] of row.cells.entries()) {
      if (i) parts.push('|')
      if (cell.value) parts.push(cell.value)
    }
    return parts.join(' ')
  }).join('\n')
  const expanded = grid => grid.flatMap(row => row.cells.map((c, i) =>
    (i ? '|' : row.header ? '^' : '>') + (c.value ? ' ' + c.value : ''))).join('\n')
  const diff = notes.match(/~~~diff\n([\s\S]+?)\n~~~/)[1].split('\n')
  const side = sign => diff.filter(l => l.startsWith(sign)).map(l => l.slice(1)).join('\n')
  assert.equal(compact(rows), side('-'))
  assert(read('../tabell-celler/fore.pipe').includes(expanded(rows)))
  const moved = table(rows, rows[2].cells[1], operation('move', 'column', 'last'))
  assert.equal(compact(moved), side('+'))
  assert.equal(expanded(moved), '^ Tur\n| Plats\n| Tid\n> Utresa\n| [a:"/kaj"|Södra kajen]\n| 18.00\n> Hemresa\n| Fyren\n|')
  assert.equal(moved[2].cells[2], rows[2].cells[1])
  const added = table(rows, rows[0].cells[2], operation('insert', 'column', 'before'), { title: 'Spår' })
  assert.deepEqual(added.map(r => r.cells[2].value), ['Spår', '', ''])
  const remove = operation('remove', 'column')
  assert.deepEqual(table(added, added[1].cells[2], remove), rows)
  assert.throws(() => table([...rows, { cells: [] }], rows[0].cells[1], remove), /radbredd/)
  const last = { value: '' }
  assert.throws(() => table([{ cells: [last] }], last, remove), /Sista kolumnen/)
  assert.equal(compact(rows), side('-'))
})

test('Fält följer vyn. Tom sträng, saknat värde och obligatoriskt mål är olika fall', () => {
  const address = runs.find(r => r.field === 'target')
  const language = runs.find(r => r.field === 'language' && r.name === 'set')
  const remove = runs.find(r => r.field === 'language' && r.name === 'remove')
  assert.deepEqual(field('a', { url: '/kaj' }, address, { address: '/hamn' }), { url: '/hamn' })
  assert.throws(() => field('a', {}, address, { address: '' }), /Ogiltigt/)
  assert.throws(() => field('a', { url: '/kaj' }, { ...remove, field: 'target' }), /Obligatoriskt/)
  assert.deepEqual(field('code', {}, language), { language: 'ts' })
  assert.deepEqual(field('code', {}, { ...language, value: '' }), { language: '' })
  assert.deepEqual(field('code', { language: 'ts' }, remove), {})
})
