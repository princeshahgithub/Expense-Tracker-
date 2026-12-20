import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

const gatedRoutes = [
  'src/app/api/debug/route.ts',
  'src/app/api/debug/[id]/route.ts',
  'src/app/api/debug/cookie/route.ts',
  'src/app/api/auth/debug/route.ts',
  'src/app/api/seed/all/route.ts',
  'src/app/api/seed/categories/route.ts',
  'src/app/api/seed/transactions/route.ts',
  'src/app/api/test/route.ts',
  'src/app/api/refresh/route.ts',
]

test('debug seed test refresh routes return 404 and touch no data', () => {
  for (const route of gatedRoutes) {
    const source = read(route)
    assert.match(source, /status: 404/, route)
    assert.doesNotMatch(source, /prisma|STORAGE|localStorage/, route)
  }
})

test('auth uses env secret, uniform errors, optional Google', () => {
  const source = read('src/app/api/auth/[...nextauth]/options.ts')
  assert.match(source, /secret: process\.env\.NEXTAUTH_SECRET/)
  assert.match(source, /googleConfigured/)
  assert.doesNotMatch(source, /User not found|Invalid password/)
  assert.match(source, /Invalid email or password/)
})

test('currency defaults are INR', () => {
  assert.match(read('prisma/schema.prisma'), /currency\s+String\s+@default\("INR"\)/)
  assert.doesNotMatch(read('src/app/api/auth/register/route.ts'), /currency: 'USD'/)
  assert.doesNotMatch(read('src/app/api/settings/route.ts'), /currency: 'USD'/)
})

test('no console logging in source', () => {
  const stack = [path.join(root, 'src')]
  while (stack.length) {
    const dir = stack.pop()
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) stack.push(full)
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        assert.doesNotMatch(fs.readFileSync(full, 'utf8'), /console\./, full)
      }
    }
  }
})

test('landing makes no premium, bank import, or thousands claims', () => {
  const source = read('src/app/page.tsx')
  assert.doesNotMatch(source, /Premium features|thousands of users|Loved by thousands|importing transactions from CSV/)
})
