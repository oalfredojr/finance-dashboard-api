import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
    DUMMY_PASSWORD_HASH,
    hashPassword,
    verifyPassword,
} from './password.js'

test('hashPassword gera hash verificável e não guarda a senha pura', async () => {
    const hash = await hashPassword('senha-segura-123')
    assert.notEqual(hash, 'senha-segura-123')
    assert.equal(await verifyPassword('senha-segura-123', hash), true)
    assert.equal(await verifyPassword('senha-errada', hash), false)
})

test('verifyPassword sem hash usa o dummy e retorna false', async () => {
    // É o caminho do login com e-mail inexistente: precisa rodar o
    // compare (mesmo custo) e nunca autenticar.
    assert.match(DUMMY_PASSWORD_HASH, /^\$2[aby]\$10\$/)
    assert.equal(await verifyPassword('qualquer-senha', undefined), false)
    assert.equal(await verifyPassword('qualquer-senha', null), false)
})

test('verifyPassword tolera senha não-string sem lançar', async () => {
    assert.equal(await verifyPassword(12345678, undefined), false)
})
