import assert from 'node:assert/strict'

// Liten läsare för deklarationer med enkla namn och enskilda markörtecken.
export function declarations(source) {
  const root = { children: [] }
  const stack = [root]
  for (const line of source.split('\n').map(s => s.trim()).filter(Boolean)) {
    if (line === '<]') {
      assert(stack.length > 1)
      stack.pop()
      continue
    }
    const block = line.startsWith('[') && line.endsWith('|>')
    const [kind, ...parts] = (block ? line.slice(1, -2) : line).split(':')
    const value = s => s.startsWith('"') ? JSON.parse(s) : s
    const node = { kind, children: [] }
    if (parts.length && !parts[0].includes('(')) node.name = value(parts.shift())
    for (const part of parts) {
      const [, key, args] = part.match(/^(\w+)\((.+)\)$/)
      const values = args.split(',').map(value)
      assert(!Object.hasOwn(node, key), 'Dubbelt värde för ' + key)
      node[key] = values.length === 1 ? values[0] : values
    }
    stack.at(-1).children.push(node)
    if (block) stack.push(node)
  }
  assert.equal(stack.length, 1)
  assert.equal(root.children.length, 1)
  return root.children[0]
}
