import validator from 'validator'

export const TRANSACTION_TYPES = ['EARNING', 'EXPENSE', 'INVESTMENT']

// Limites espelhando as colunas do banco (01-init.sql), para rejeitar com
// 400 em vez de deixar o Postgres truncar/estourar com 500.
export const MAX_NAME_LENGTH = 50 // users.first_name / last_name VARCHAR(50)
export const MAX_EMAIL_LENGTH = 100 // users.email VARCHAR(100)
export const MAX_TRANSACTION_NAME_LENGTH = 100 // transactions.name VARCHAR(100)
export const MAX_AMOUNT = 99999999.99 // transactions.amount NUMERIC(10, 2)

export const isValidTransactionType = (type) => TRANSACTION_TYPES.includes(type)

export const isValidUuid = (value) =>
    typeof value === 'string' && validator.isUUID(value)

export const isValidEmail = (email) =>
    typeof email === 'string' &&
    email.trim().length <= MAX_EMAIL_LENGTH &&
    validator.isEmail(email.trim())

// Data ISO 8601 de verdade (strict rejeita 2026-02-30) dentro de uma
// faixa sã, para não gravar ano 9999 nem data impossível.
export const isValidDate = (date) => {
    if (typeof date !== 'string' || !validator.isISO8601(date, { strict: true })) {
        return false
    }
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) {
        return false
    }
    const year = parsed.getUTCFullYear()
    return year >= 1970 && year <= 2100
}

export const MIN_PASSWORD_LENGTH = 8
// O bcrypt só considera os primeiros 72 bytes; acima disso a senha seria
// truncada em silêncio, então rejeitamos na definição da senha.
export const MAX_PASSWORD_LENGTH = 72

export const isValidPassword = (password) =>
    typeof password === 'string' &&
    password.length >= MIN_PASSWORD_LENGTH &&
    password.length <= MAX_PASSWORD_LENGTH

export const isPositiveAmount = (amount) =>
    typeof amount === 'number' && Number.isFinite(amount) && amount > 0

// Valor de transação válido: positivo, finito, dentro do NUMERIC(10,2) e
// com no máximo 2 casas decimais (senão o banco arredonda em silêncio).
export const isValidAmount = (amount) =>
    isPositiveAmount(amount) &&
    amount <= MAX_AMOUNT &&
    Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-9

// Nome válido: string não vazia depois do trim, até o limite da coluna.
export const isValidName = (name, maxLength = MAX_NAME_LENGTH) =>
    typeof name === 'string' &&
    name.trim().length > 0 &&
    name.trim().length <= maxLength

export const normalizeEmail = (email) => email.trim().toLowerCase()

export const trimName = (name) =>
    typeof name === 'string' ? name.trim() : name

// Retorna o primeiro campo obrigatório ausente/vazio, ou null se todos
// estiverem preenchidos. Strings só com espaços contam como ausentes.
export const findMissingField = (params, requiredFields) =>
    requiredFields.find(
        (field) =>
            !params?.[field] ||
            (typeof params[field] === 'string' &&
                params[field].trim().length === 0),
    ) ?? null

export const hasNoFields = (params) =>
    !params || Object.keys(params).length === 0

// Campos fora da lista permitida (mass assignment): ex. mandar `id` ou
// `user_id` num PATCH. Retorna a lista dos campos desconhecidos.
export const findUnknownFields = (params, allowedFields) =>
    Object.keys(params ?? {}).filter((field) => !allowedFields.includes(field))

// Filtro mês/ano das listagens: {} quando não informado (ou informado
// pela metade), { month, year } quando válido e null quando inválido.
export const parseMonthYearFilter = ({ month, year }) => {
    if (!month || !year) {
        return {}
    }

    const monthNum = parseInt(month, 10)
    const yearNum = parseInt(year, 10)

    if (
        Number.isNaN(monthNum) ||
        Number.isNaN(yearNum) ||
        monthNum < 1 ||
        monthNum > 12 ||
        yearNum < 2000 ||
        yearNum > 2100
    ) {
        return null
    }

    return { month: monthNum, year: yearNum }
}
