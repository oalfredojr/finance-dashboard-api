import jwt from 'jsonwebtoken'

export const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader) {
            return res
                .status(401)
                .json({ message: 'Authorization header missing' })
        }

        const token = authHeader.split(' ')[1] // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ message: 'Token missing' })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded // { id, email, iat, exp }

        next()
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired' })
        }
        if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
            return res.status(401).json({ message: 'Invalid token' })
        }
        console.error('Auth middleware error:', error)
        return res.status(500).json({ message: 'Authentication error' })
    }
}

// Garante que o :userId da URL (e o user_id do corpo, se enviado) é o
// próprio dono do token. Sem isso, qualquer usuário logado acessava os
// dados de outro só trocando o id na URL.
export const ensureSelfMiddleware = (req, res, next) => {
    const requestedIds = [req.params?.userId, req.body?.user_id].filter(
        Boolean,
    )

    if (requestedIds.some((id) => id !== req.user?.id)) {
        return res
            .status(403)
            .json({ message: 'Forbidden: resource belongs to another user' })
    }

    return next()
}
