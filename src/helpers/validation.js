import validator from 'validator'

export const TRANSACTION_TYPES = ['EARNING', 'EXPENSE', 'INVESTMENT']

export const isValidTransactionType = (type) => TRANSACTION_TYPES.includes(type)

export const isValidUuid = (value) => validator.isUUID(value)

export const isValidEmail = (email) => validator.isEmail(email)

export const isValidDate = (date) => validator.isISO8601(date)

export const MIN_PASSWORD_LENGTH = 8
// O bcrypt só considera os primeiros 72 bytes; acima disso a senha seria
// truncada em silêncio, então rejeitamos na definição da senha.
export const MAX_PASSWORD_LENGTH = 72

export const isValidPassword = (password) =>
    typeof password === 'string' &&
    password.length >= MIN_PASSWORD_LENGTH &&
    password.length <= MAX_PASSWORD_LENGTH

export const isPositiveAmount = (amount) =>
    typeof amount === 'number' && amount > 0

export const normalizeEmail = (email) => email.trim().toLowerCase()

// Retorna o primeiro campo obrigatório ausente/vazio, ou null se todos
// estiverem preenchidos. Strings só com espaços contam como ausentes.
export const findMissingField = (params, requiredFields) =>
    requiredFields.find(
        (field) =>
            !params[field] ||
            (typeof params[field] === 'string' &&
                params[field].trim().length === 0),
    ) ?? null

export const hasNoFields = (params) =>
    !params || Object.keys(params).length === 0

// Filtro mês/ano das listagens: {} quando não informado (ou informado
// pela metade), { month, year } quando válido e null quando inválido.
export const parseMonthYearFilter = ({ month, year }) => {
    if (!month || !year) {
        return {}
    }

    const monthNum = parseInt(month, 10)
    const yearNum = parseInt(year, 10)

    if (monthNum < 1 || monthNum > 12 || yearNum < 2000 || yearNum > 2100) {
        return null
    }

    return { month: monthNum, year: yearNum }
}
