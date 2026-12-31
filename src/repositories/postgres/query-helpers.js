// Monta a cláusula SET de um UPDATE só com os campos permitidos. Sem a
// lista, qualquer chave do corpo entraria direto no SQL (inclusive trocar
// id/user_id do registro). Retorna o trecho SQL e os valores na ordem dos
// placeholders $1..$n.
export const buildUpdateClause = (allowedFields, params) => {
    const fields = []
    const values = []

    for (const key of allowedFields) {
        if (params[key] !== undefined) {
            fields.push(`${key} = $${values.length + 1}`)
            values.push(params[key])
        }
    }

    if (fields.length === 0) {
        throw new Error('Invalid fields to update')
    }

    return { setClause: fields.join(', '), values }
}

// Condição SQL do filtro mês/ano, a partir do placeholder informado.
export const monthYearCondition = (paramIndex) =>
    `AND EXTRACT(MONTH FROM date) = $${paramIndex} AND EXTRACT(YEAR FROM date) = $${paramIndex + 1}`
