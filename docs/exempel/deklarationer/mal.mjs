// Modellprov för B i SEMANTISKA-MAL.md. Ett intervall per berörd
// följd, med slutet exkluderat. Ankaret är en förekomst i modellen.
import assert from 'node:assert/strict'

function locate(sequences, anchor) {
  assert(anchor && typeof anchor === 'object', 'Saknar aktiv förekomst')
  let position
  for (const sequence of sequences) {
    const index = sequence.indexOf(anchor)
    if (index < 0) continue
    assert(position === undefined && sequence.lastIndexOf(anchor) === index, 'Tvetydig förekomst')
    position = index
  }
  assert(position !== undefined, 'Förekomsten saknas')
  return position
}

function subtree(items, level, anchor) {
  const start = locate([items], anchor)
  let previous = 0
  for (const item of items) {
    const depth = item[level]
    assert(Number.isInteger(depth) && depth >= 1 && depth <= previous + 1, 'Fel nivå')
    previous = depth
  }
  let end = start + 1
  while (end < items.length && items[end][level] > anchor[level]) end++
  return [{ sequence: items, start, end }]
}

function sameIndex(rows, cells, anchor) {
  const sequences = rows.map(row => row[cells])
  assert(sequences.every(Array.isArray), 'Saknad samling')
  const start = locate(sequences, anchor)
  for (const sequence of sequences) {
    const entry = sequence[start]
    assert(entry && typeof entry === 'object', 'Saknad förekomst på samma position')
  }
  return sequences.map(sequence => ({ sequence, start, end: start + 1 }))
}

// Slå upp namnen i content även när det saknas modelldata.
export function bindTarget(target, content) {
  assert.equal(target.kind, 'target')
  const relations = Object.keys(target).filter(key => !['kind', 'name', 'children'].includes(key))
  assert.equal(relations.length, 1, 'Förväntade en relation')
  const [relation] = relations
  assert(['subtree', 'sameIndex'].includes(relation), 'Okänd relation')
  const args = target[relation]
  assert(Array.isArray(args) && args.length === 2, 'Fel argument')
  const [collection, field] = args
  const repeat = (parent, name) => parent.children.find(n => n.kind === 'repeat' && n.name === name)
  const outer = repeat(content, collection)
  assert(outer, 'Okänd samling')
  if (relation === 'subtree') {
    assert.equal(outer.depth, field, 'Okänt nivåfält')
    return (model, anchor) => subtree(model[collection], field, anchor)
  }
  assert(repeat(outer, field), 'Okänd inre samling')
  return (model, anchor) => sameIndex(model[collection], field, anchor)
}

export function bindTargets(element) {
  const content = element.children.find(n => n.kind === 'content')
  const targets = new Map()
  for (const target of element.children.filter(n => n.kind === 'target')) {
    assert(target.name && !targets.has(target.name), 'Saknat eller dubbelt målnamn')
    targets.set(target.name, bindTarget(target, content))
  }
  return targets
}
