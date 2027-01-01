// Isolerat prov för UPPREPNING.md. Enbart deklarationerna och exemplen
// i provet. Inline-innehåll behåller här sin ursprungliga Pipe-text.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { declarations } from './deklarationer.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const sample = (name, version = 'fore') => read('../' + name + '/' + version + '.pipe')
const notes = read('../../UPPREPNING.md')
const commands = read('../../KOMMANDON.md')
const examples = [...commands.matchAll(/~~~text\n(\[(?:editor|command:)[\s\S]*?)\n~~~/g)]
  .map(m => declarations(m[1]))
const example = name => examples.find(n => n.kind === 'command' && n.name === name)

const pkg = declarations(read('../../../standard.pipe'))
const travel = declarations(read('upprepning.pipe'))
const get = (name, kind, source = pkg) => source.children.find(n => n.kind === 'element' && n.name === name)
  .children.find(n => n.kind === kind)
const rule = name => get(name, 'content').children[0]
const editor = name => get(name, 'editor')?.children ?? []
const command = (name, id) => pkg.children.find(n => n.kind === 'element' && n.name === name)
  .children.find(n => n.kind === 'command' && n.name === id)
const [list, table, travelTemplate] = [...notes.matchAll(/~~~text\n(\[view\|>[\s\S]+?)\n~~~/g)]
  .map(m => declarations(m[1]).children[0])
const stops = get('etapper', 'view', travel).children[0]

// Använd B som de två förvalda mallarna för A.
function view(name, declaration = get(name, 'view')) {
  const { name: role, style, children } = declaration
  if (!role) {
    assert.equal(children.length, 1)
    return children[0]
  }
  assert.equal(children.length, 0)
  const template = { list, table }[role]
  assert(template)
  return style ? { ...template, style } : template
}

// Samma upprepning för poster, rader och celler. Namn slås upp lokalt.
function project(template, record) {
  const result = { role: template.as ?? template.kind }
  if (template.style) result.style = template.style
  for (const [key, name] of Object.entries(template)) {
    if (!key.endsWith('From')) continue
    assert(Object.hasOwn(record, name), 'Okänt fält ' + name)
    result[key.slice(0, -4)] = record[name]
  }
  for (const child of template.children) {
    assert(Object.hasOwn(record, child.name), 'Okänd plats ' + child.name)
    const value = record[child.name]
    if (child.kind === 'repeat') {
      assert(!result.children, 'Dubbel samling')
      result.children = value.map(item => project(child, item))
    } else {
      assert.equal(child.kind, 'body')
      const name = child.as ?? child.name
      assert(!Object.hasOwn(result, name), 'Dubbel plats ' + name)
      result[name] = value
    }
  }
  return result
}

// Kontrollera mallen även när det saknas data. Låt ett exempel av varje
// post innehålla typerna från deklarationen i stället för faktiska värden.
function shape(def) {
  const record = {}
  if (def.depth) record[def.depth] = 'integer'
  if (def.header) record[def.header[1]] = 'boolean'
  for (const child of def.children) {
    if (child.kind === 'body') record[child.name] = child.as
    if (child.kind === 'repeat') Object.assign(record, shape(child))
  }
  return { [def.name]: [record] }
}

test('Standardbiblioteket har tolv element och båda vyformerna ger samma bindningar', () => {
  const elements = pkg.children.filter(n => n.kind === 'element')
  assert.deepEqual(elements.map(n => n.name).sort(),
    ['_', 'a', 'b', 'code', 'h', 'i', 'n', 'ol', 'p', 'raw', 'table', 'ul'])
  for (const element of elements) {
    for (const kind of ['content', 'view']) {
      assert.equal(element.children.filter(n => n.kind === kind).length, 1)
    }
  }
  assert.deepEqual(view('ul'), list)
  assert.deepEqual(view('table'), view('table', declarations('view:table')))
  assert.deepEqual(stops, travelTemplate)
  const syntax = read('../../SYNTAX.md')
  const examples = [...syntax.matchAll(/\x60{3}text\n(\[element:(?:ul|table)\|>[\s\S]+?)\n\x60{3}/g)]
  assert.equal(examples.length, 2)
  for (const [, source] of examples) {
    const decl = declarations(source)
    assert.deepEqual(decl, elements.find(n => n.name === decl.name))
  }
})

test('Tomma samlingar kan kontrolleras mot de deklarerade platserna', () => {
  const def = rule('ol')
  const expected = { role: 'list', style: 'number', children: [
    { role: 'item', level: 'integer', label: 'inline', details: 'blocks' }
  ] }
  assert.deepEqual(project(view('ol'), shape(def)), expected)
  assert.deepEqual(project(view('table'), shape(rule('table'))), {
    role: 'table', children: [{ role: 'row', header: 'boolean', children: [
      { role: 'cell', value: 'inline' }
    ] }]
  })
  const faulty = structuredClone(view('ol'))
  const slots = faulty.children[0].children
  slots[0].name = 'lable'
  assert.deepEqual(project(faulty, { items: [] }).children, [])
  assert.throws(() => project(faulty, shape(def)), /Okänd plats lable/)
  slots[0].name = 'label'
  slots.push(slots[0])
  assert.throws(() => project(faulty, shape(def)), /Dubbel plats label/)
})

// Barnblock lämnas som en enhet av värden. Rader i kod får aldrig bli poster.
function items(def, parts) {
  const [label, details] = def.children
  assert.deepEqual([label.as, details.as], ['inline', 'blocks'])
  const result = []
  for (const part of parts) {
    if (typeof part !== 'string') {
      assert(result.length, 'Block utan post')
      result.at(-1)[details.name].push(part)
      continue
    }
    const marker = part.slice(0, part.indexOf(' '))
    const level = marker.length
    assert(level && marker === def.line.repeat(level) && part[level] === ' ')
    assert(level <= (result.at(-1)?.[def.depth] ?? 0) + 1, 'Nivåhopp')
    result.push({ [def.depth]: level, [label.name]: part.slice(level + 1), [details.name]: [] })
  }
  return { [def.name]: result }
}

function branchEnd(posts, from) {
  let end = from + 1
  while (end < posts.length && posts[end].level > posts[from].level) end++
  return end
}

function moveBefore(posts, from, to) {
  const end = branchEnd(posts, from)
  assert(to < from || to >= end, 'Mål i egen gren')
  const copy = posts.slice()
  const branch = copy.splice(from, end - from)
  copy.splice(to >= end ? to - branch.length : to, 0, ...branch)
  return copy
}

const listSource = posts => posts.flatMap(p =>
  ['>'.repeat(p.level) + ' ' + p.label, ...p.details.map(b => b.source)]).join('\n')

test('Flytt av en gren följer facit och samma mall kan binda om namnen', () => {
  const before = sample('lista')
  const lines = before.split('[ul|>\n')[1].split('\n<]')[0]
  const records = items(rule('ul'), lines.split('\n'))
  const posts = project(view('ul'), records).children
  assert.equal(view('ul').style, 'bullet')
  assert.deepEqual(rule('ul'), rule('ol'))
  assert.equal(listSource(posts), lines)
  const moved = moveBefore(posts, 1, posts.length)
  assert.equal(before.replace(lines, listSource(moved)), sample('lista', 'efter'))
  assert.throws(() => moveBefore(posts, 1, 2), /egen gren/)
  const renamed = items(get('etapper', 'content', travel).children[0], lines.split('\n'))
  assert.deepEqual(project(stops, renamed), project(view('ol'), records))
  assert.throws(() => project(list, renamed), /Okänd plats/)
  assert.throws(() => items(rule('ul'), ['> A', '>>> B']), /Nivåhopp/)
  assert.equal(items(rule('ul'), ['> > 10 kg']).items[0].label, '> 10 kg')
})

// A. Endast den aktiva redigeringsytans bindningar deltar.
function actionAt(element, slot, key) {
  const matches = editor(element).filter(a => a.in === slot && a.key === key)
  assert(matches.length <= 1, 'Tvetydigt kortkommando')
  return matches[0]?.name
}

function indent(posts, from) {
  const level = posts[from].level
  let prev = from - 1
  while (prev >= 0 && posts[prev].level > level) prev--
  if (prev < 0 || posts[prev].level !== level) return false
  const end = branchEnd(posts, from)
  for (let i = from; i < end; i++) posts[i].level++
  return true
}

test('A. Tangenter gäller i postens text, inte i ett underordnat kodblock', () => {
  for (const list of ['ul', 'ol']) {
    assert.equal(actionAt(list, 'label', 'Enter'), 'splitItem')
    assert.equal(actionAt(list, 'label', 'Tab'), 'indentBranch')
    assert.equal(actionAt(list, 'label', 'Shift+Tab'), 'outdentBranch')
    assert.equal(actionAt(list, 'details', 'Tab'), undefined)
  }
  assert.equal(actionAt('code', 'body', 'Enter'), undefined)
  assert.equal(actionAt('code', 'body', 'Tab'), undefined)
  assert.equal(actionAt('table', 'cell', 'Tab'), 'nextCell')
  assert.equal(actionAt('table', 'cell', 'Shift+Tab'), 'previousCell')
  const posts = project(view('ul'), items(rule('ul'), ['> A', '> B', '>> C', '> D'])).children
  assert.equal(indent(posts, 0), false)
  assert.equal(indent(posts, 2), false)
  assert.equal(indent(posts, 1), true)
  assert.equal(listSource(posts), '> A\n>> B\n>>> C\n> D')
})

test('A. Tab i Kontrollera svaret lämnar hela kodblocket orört', () => {
  const before = sample('nastlat')
  const lines = before.split('[ol|>\n')[1].split('\n<]')[0]
  const [first, second, ...rest] = lines.split('\n')
  const last = rest.pop()
  const code = { source: rest.join('\n') }
  const posts = project(view('ol'), items(rule('ol'), [first, second, code, last])).children
  assert.equal(posts[1].details[0], code)
  const handlers = { indentBranch: indent }
  assert.equal(handlers[actionAt('ol', 'label', 'Tab')](posts, 1), true)
  assert.equal(before.replace(lines, listSource(posts)), sample('nastlat', 'niva'))
})

// B. Endast lokala strängvärden och en enda operation i standardbiblioteket.
function bindCommand(decl, values = {}) {
  const inputs = new Map()
  for (const input of decl.children.slice(0, -1)) {
    assert.equal(input.kind, 'input', 'En enda run sist')
    assert.equal(input.type, 'string')
    assert(!inputs.has(input.name), 'Dubbelt indatafält')
    assert(Object.hasOwn(values, input.name) && typeof values[input.name] === 'string', 'Saknat strängvärde')
    inputs.set(input.name, values[input.name])
  }
  const op = decl.children.at(-1)
  assert.equal(op?.kind, 'run', 'En enda run sist')
  const result = { ...op }
  for (const [key, ref] of Object.entries(op)) {
    if (!key.endsWith('From')) continue
    const arg = key.slice(0, -4)
    assert(!Object.hasOwn(result, arg), 'Dubbelt argument')
    assert(inputs.has(ref), 'Okänd bindning')
    result[arg] = inputs.get(ref)
    delete result[key]
  }
  return result
}

test('B. Standardkommandon är lokala och kan bara anropa en rolloperation', () => {
  const roles = {
    a: ['unwrap'], code: ['unset'],
    ul: ['splitItem', 'indentBranch', 'outdentBranch', 'insertItem'],
    ol: ['splitItem', 'indentBranch', 'outdentBranch', 'insertItem'],
    table: ['nextCell', 'previousCell', 'insertColumn']
  }
  for (const el of pkg.children.filter(n => n.kind === 'element')) {
    const allowed = roles[el.name] ?? []
    const local = el.children.filter(n => n.kind === 'command')
    const names = new Set(allowed)
    for (const decl of local) {
      assert(!names.has(decl.name))
      names.add(decl.name)
      const op = bindCommand(decl, { title: 'Spår', text: 'Kontrollera svaret' })
      assert(allowed.includes(op.name))
      assert(editor(el.name).some(a => a.name === decl.name))
    }
    for (const action of editor(el.name)) assert(names.has(action.name))
  }
  for (const element of ['ul', 'ol']) {
    const op = bindCommand(command(element, 'addChild'), { text: 'Kontrollera svaret' })
    assert.deepEqual(op, bindCommand(example('addCheck')))
  }
  const named = command('table', 'insertNamedColumn')
  assert.deepEqual(named, example('insertNamedColumn'))
  assert.throws(() => bindCommand(named, {}), /Saknat strängvärde/)
  assert.throws(() => bindCommand(example('addPythonCheck')), /En enda run/)
  const bad = structuredClone(named)
  bad.children.at(-1).headingFrom = 'missing'
  assert.throws(() => bindCommand(bad, { title: 'Spår' }), /Okänd bindning/)
})

// B och C. Prova bara kontrollstegets operationer. Ingen ändring av
// originalet eller förflyttning av den riktiga markören under planeringen.
function planCheck(name, posts, index, allowBlock) {
  const draft = structuredClone(posts)
  let target = draft[index]
  let focus
  for (const op of example(name).children) {
    assert.equal(op.kind, 'run')
    if (op.name === 'insertItem') {
      assert.equal(op.at, 'lastChild')
      target = { role: 'item', level: target.level + 1, label: op.text, details: [] }
      draft.splice(branchEnd(draft, index), 0, target)
    } else if (op.name === 'insertBlock') {
      const slot = target[op.in]
      assert(Array.isArray(slot) && allowBlock(op.element), 'Blocket är inte tillåtet')
      assert.equal(get(op.element, 'content').name, 'literal')
      target = { body: '', source: '[' + op.element + ':' + op.language + '|>>\n<<]' }
      slot.push(target)
    } else if (op.name === 'focus') {
      assert(Object.hasOwn(target, op.in))
      focus = { target, slot: op.in }
    } else assert.fail('Okänd operation ' + op.name)
  }
  return { draft, focus }
}

test('B. Kontrollsteget läggs efter en befintlig gren och före nästa syskon', () => {
  const posts = project(view('ol'), items(rule('ol'), ['> A', '>> B', '>>> C', '> D'])).children
  const { draft } = planCheck('addCheck', posts, 0)
  assert.equal(listSource(draft), '> A\n>> B\n>>> C\n>> Kontrollera svaret\n> D')
})

test('C. Planera kontrollsteg och kod tillsammans. Ett nej i steg två lämnar källan orörd', () => {
  const lines = commands.match(/~~~diff\n( > Hämta data[\s\S]+?)\n~~~/)[1].split('\n')
  const before = lines.filter(l => l.startsWith(' ')).map(l => l.slice(1))
  const posts = project(view('ol'), items(rule('ol'), before)).children
  assert.throws(() => planCheck('addPythonCheck', posts, 0, () => false), /inte tillåtet/)
  assert.equal(listSource(posts), before.join('\n'))
  const { draft, focus } = planCheck('addPythonCheck', posts, 0, name => name === 'code')
  assert.equal(listSource(draft), lines.map(l => l.slice(1)).join('\n'))
  assert.equal(focus.target, draft[1].details[0])
  assert.equal(focus.slot, 'body')
  assert.equal(listSource(posts), before.join('\n'))
})

// Använd skyddade intervall från värden, här angivna för hand i motprovet.
function boundaries(text, separator, protectedParts) {
  const offsets = [0]
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== separator || (i && text[i - 1] !== ' ')) continue
    if (i + 1 < text.length && text[i + 1] !== ' ') continue
    if (protectedParts.some(([a, b]) => a <= i && i < b)) continue
    offsets.push(i + 1)
  }
  return offsets
}

function readTable(lines, properties = {}, protectedParts = []) {
  const rows = rule('table')
  const [header, flag] = rows.header
  const [cells] = rows.children
  const [separator, continuation, body] = cells.children
  assert.deepEqual([separator.kind, continuation.kind, body.as], ['split', 'nextLine', 'inline'])
  const [key, choice] = continuation.when
  const multiline = properties[key] === choice
  assert(multiline || !Object.hasOwn(properties, key), 'Okänd syntax')
  const data = []
  const positions = []
  for (const [index, line] of lines.entries()) {
    const mark = line[0]
    assert(line[1] === ' ' || (multiline && line.length === 1))
    const text = line.slice(2)
    if (multiline && mark === continuation.name) {
      assert(data.length, 'Cell utan rad')
      data.at(-1)[cells.name].push({ [body.name]: text })
      positions.at(-1).push({ index })
      continue
    }
    assert(mark === rows.line || (mark === header && !data.length), 'Fel radmarkör')
    const offsets = multiline ? [0] : boundaries(text, separator.name, protectedParts[index] ?? [])
    const parts = offsets.map((start, i) => ({
      [body.name]: text.slice(start, i + 1 < offsets.length ? offsets[i + 1] - 1 : text.length).trim()
    }))
    data.push({ [flag]: mark === header, [cells.name]: parts })
    positions.push(offsets.map(start => ({ index, offset: 2 + start })))
  }
  const result = project(view('table'), { [rows.name]: data }).children
  assert(result.every(row => row.children.length === result[0].children.length), 'Fel radbredd')
  // Insättning före en befintlig kolumn. Använd källans gränser även i
  // rader med tomma celler eller skyddade lodstreck. Arbeta bakifrån på en kopia.
  function insertBefore(column, title) {
    assert(column >= 0 && column < result[0].children.length)
    const copy = [...lines]
    const literal = (title ?? '').replace(/[\\[\]]/g, ch => '\\' + ch)
    const heading = multiline ? literal : literal.replaceAll(separator.name, '\\' + separator.name)
    for (let i = result.length - 1; i >= 0; i--) {
      const { index, offset } = positions[i][column]
      const value = result[i].header && heading ? ' ' + heading : ''
      if (column === 0) {
        const mark = lines[index][0]
        const rest = lines[index].slice(1)
        if (multiline) copy.splice(index, 1, mark + value, continuation.name + rest)
        else copy[index] = mark + value + ' ' + separator.name + rest
      } else if (multiline) copy.splice(index, 0, continuation.name + value)
      else copy[index] = lines[index].slice(0, offset) + value + ' ' + separator.name + lines[index].slice(offset)
    }
    return copy
  }
  return { rows: result, insertBefore }
}

const grid = (...args) => readTable(...args).rows

// B. Samma rolloperation i båda formerna, med fast eller bunden rubrik.
function runColumn(decl, target, column, values) {
  const op = bindCommand(decl, values)
  assert.equal(op.name, 'insertColumn')
  assert.equal(op.side, 'before')
  if (op.heading !== undefined) assert(target.rows[0]?.header, 'Rubrikrad saknas')
  return target.insertBefore(column, op.heading)
}

test('B. Spårkommandot ger exakt samma rubrik och tomma celler i båda skrivsätten', () => {
  const fixed = example('addTrack')
  const named = command('table', 'insertNamedColumn')
  const diff = commands.match(/~~~diff\n(-\^ Tur [\s\S]+?)\n~~~/)[1].split('\n')
  const side = sign => diff.filter(l => l.startsWith(sign)).map(l => l.slice(1))
  const compact = side('-')
  const expanded = sample('tabell-celler').split('[table:syntax(cells)|>\n')[1].split('\n<]')[0].split('\n')
  const a = runColumn(named, readTable(compact), 2, { title: 'Spår' })
  const b = runColumn(named, readTable(expanded, { syntax: 'cells' }), 2, { title: 'Spår' })
  assert.deepEqual(a, runColumn(fixed, readTable(compact), 2))
  assert.deepEqual(b, runColumn(fixed, readTable(expanded, { syntax: 'cells' }), 2))
  assert.deepEqual(a, side('+'))
  assert.deepEqual(grid(a), grid(b, { syntax: 'cells' }))
  assert.deepEqual(compact, side('-'))
  assert.throws(() => runColumn(fixed, readTable(compact.slice(1)), 2), /Rubrikrad saknas/)
  const broken = [...compact, '> Saknar | Plats']
  assert.throws(() => runColumn(fixed, readTable(broken), 2), /Fel radbredd/)
  assert.deepEqual(broken, [...side('-'), '> Saknar | Plats'])
})

test('B. En rubrik med lodstreck och en tom första kolumn får rätt källform', () => {
  const named = command('table', 'insertNamedColumn')
  const empty = command('table', 'insertEmptyColumn')
  const values = { title: 'A | B' }
  assert.deepEqual(runColumn(named, readTable(['^ Tur', '> Hem']), 0, values),
    ['^ A \\| B | Tur', '> | Hem'])
  assert.deepEqual(runColumn(named, readTable(['^ Tur', '> Hem'], { syntax: 'cells' }), 0, values),
    ['^ A | B', '| Tur', '>', '| Hem'])
  const rows = readTable(['> Hem'])
  assert.throws(() => runColumn(named, rows, 0, values), /Rubrikrad saknas/)
  assert.deepEqual(runColumn(empty, rows, 0), ['> | Hem'])
  assert.deepEqual(runColumn(empty, readTable(['> Hem'], { syntax: 'cells' }), 0), ['>', '| Hem'])
})

test('En rad per tur och en rad per cell ger samma rutnät före och efter tidsbytet', () => {
  for (const version of ['fore', 'efter']) {
    const compact = sample('tabell', version).split('[table|>\n')[1].split('\n<]')[0]
    const expanded = sample('tabell-celler', version).split('[table:syntax(cells)|>\n')[1].split('\n<]')[0]
    const a = readTable(compact.split('\n'))
    const b = readTable(expanded.split('\n'), { syntax: 'cells' })
    const rows = a.rows
    assert.deepEqual(b.rows, rows)
    assert.deepEqual(rows.map(row => row.header), [true, false, false])
    assert.equal(rows[2].children[1].value, version === 'fore' ? '' : '22.00')
    assert.equal(rows[1].children[2].value, '[a:"/kaj"|Södra kajen]')
    const expected = structuredClone(rows)
    expected.forEach(row => row.children.splice(2, 0, { role: 'cell', value: row.header ? 'Spår' : '' }))
    assert.deepEqual(grid(a.insertBefore(2, 'Spår')), expected)
    assert.deepEqual(grid(b.insertBefore(2, 'Spår'), { syntax: 'cells' }), expected)
    assert.deepEqual(a.rows, b.rows)
  }
})

test('Gränser för celler, skyddad kod och ofullständiga rader', () => {
  const code = '[code|git log | head|]'
  const two = grid(['> ' + code + ' | Visa historik'], {}, [[[0, code.length]]])
  assert.equal(two[0].children[0].value, code)
  const source = ['> ' + code + ' | Visa historik']
  assert.deepEqual(readTable(source, {}, [[[0, code.length]]]).insertBefore(1, 'X'),
    ['> ' + code + ' | | Visa historik'])
  assert.equal(grid(['> A | B'])[0].children.length, 2)
  assert.equal(grid(['> A | B'], { syntax: 'cells' })[0].children.length, 1)
  assert.deepEqual(grid(['> | B |'])[0].children.map(c => c.value), ['', 'B', ''])
  assert.throws(() => grid(['^ A | B | C', '> A | C']), /radbredd/)
  assert.throws(() => grid(['| B'], { syntax: 'cells' }), /utan rad/)
  assert.throws(() => grid(['> A'], { syntax: 'other' }), /Okänd syntax/)
})
