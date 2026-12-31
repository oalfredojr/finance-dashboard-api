export const badRequest = (body) => ({
    statusCode: 400,
    body,
})

export const created = (body) => ({
    statusCode: 201,
    body,
})

export const ok = (body) => ({
    statusCode: 200,
    body,
})

export const notFound = (body) => ({
    statusCode: 404,
    body,
})

export const serverError = () => ({
    statusCode: 500,
    body: { message: 'Internal server error' },
})

// Adaptador rota -> controller: instancia o controller, executa com a
// requisição e responde com o statusCode/body retornados.
export const controllerHandler = (Controller) => async (req, res) => {
    const { statusCode, body } = await new Controller().execute(req)
    res.status(statusCode).json(body)
}
