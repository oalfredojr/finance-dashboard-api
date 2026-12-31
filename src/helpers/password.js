import bcrypt from 'bcrypt'

export const hashPassword = (password) => bcrypt.hash(password, 10)

// Hash bcrypt (custo 10, igual ao das senhas reais) de um valor aleatório,
// usado no login quando o e-mail não existe: o compare roda mesmo assim
// para o tempo de resposta não revelar se a conta existe.
export const DUMMY_PASSWORD_HASH =
    '$2b$10$F39vQkwTekX04V0xhvlpjuOTuobYwa6ick83EZVFnXDhbvBgILUEe'

export const verifyPassword = (password, hash) =>
    bcrypt.compare(
        typeof password === 'string' ? password : '',
        hash || DUMMY_PASSWORD_HASH,
    )
