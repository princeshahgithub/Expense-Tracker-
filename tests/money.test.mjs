import test from 'node:test'
import assert from 'node:assert/strict'
import { parseAmount, isSupportedCurrency, DEFAULT_CURRENCY } from '../src/lib/money.ts'

test('default currency is INR', () => {
  assert.equal(DEFAULT_CURRENCY, 'INR')
})

test('valid amounts parse to two decimal places', () => {
  assert.equal(parseAmount(10000), 10000)
  assert.equal(parseAmount('29.99'), 29.99)
  assert.equal(parseAmount(0.1), 0.1)
})

test('invalid amounts are rejected', () => {
  for (const value of [0, -5, NaN, Infinity, 'abc', '', null, undefined, {}, 1.234, 1000000001]) {
    assert.equal(parseAmount(value), null, String(value))
  }
})

test('currency allowlist', () => {
  assert.equal(isSupportedCurrency('INR'), true)
  assert.equal(isSupportedCurrency('USD'), true)
  assert.equal(isSupportedCurrency('XXX'), false)
  assert.equal(isSupportedCurrency(42), false)
})
