import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { REQUIRED } from '../src/assets-required.js'

const dir = new URL('../assets/', import.meta.url)

test('todos os assets exigidos existem na pasta plana assets/', () => {
  const faltando = REQUIRED.filter((n) => !existsSync(new URL(encodeURIComponent(n), dir)))
  assert.deepEqual(faltando, [])
})

test('assets/ é plana (sem subpastas)', () => {
  const subpastas = readdirSync(dir).filter((n) => statSync(new URL(encodeURIComponent(n), dir)).isDirectory())
  assert.deepEqual(subpastas, [])
})

test('nenhum asset acima de 2 MB (palco carrega rápido em máquina fria)', () => {
  const grandes = readdirSync(dir).filter((n) => statSync(new URL(encodeURIComponent(n), dir)).size > 2 * 1024 * 1024)
  assert.deepEqual(grandes, [])
})
