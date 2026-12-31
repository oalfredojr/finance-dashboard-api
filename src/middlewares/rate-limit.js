// Rate limiter simples em memória (janela fixa por IP), sem dependência
// externa. Suficiente para uma instância só (Render/Railway free tier);
// com várias instâncias, cada uma conta separadamente — nesse caso vale
// trocar por um store compartilhado (ex.: Redis).
export const createRateLimiter = ({
    windowMs,
    max,
    message = 'Too many requests, please try again later.',
    now = () => Date.now(),
} = {}) => {
    if (!Number.isFinite(windowMs) || windowMs <= 0) {
        throw new Error('createRateLimiter: windowMs must be positive')
    }
    if (!Number.isInteger(max) || max <= 0) {
        throw new Error('createRateLimiter: max must be a positive integer')
    }

    // ip -> { count, resetAt }
    const hits = new Map()

    const pruneExpired = (currentTime) => {
        for (const [key, entry] of hits) {
            if (entry.resetAt <= currentTime) {
                hits.delete(key)
            }
        }
    }

    return (req, res, next) => {
        const currentTime = now()
        const key = req.ip || req.socket?.remoteAddress || 'unknown'

        let entry = hits.get(key)
        if (!entry || entry.resetAt <= currentTime) {
            // Limpeza ocasional para o Map não crescer sem limite.
            if (hits.size > 1000) {
                pruneExpired(currentTime)
            }
            entry = { count: 0, resetAt: currentTime + windowMs }
            hits.set(key, entry)
        }

        entry.count += 1

        const remaining = Math.max(max - entry.count, 0)
        const resetSeconds = Math.ceil((entry.resetAt - currentTime) / 1000)

        res.setHeader('RateLimit-Limit', String(max))
        res.setHeader('RateLimit-Remaining', String(remaining))
        res.setHeader('RateLimit-Reset', String(resetSeconds))

        if (entry.count > max) {
            res.setHeader('Retry-After', String(resetSeconds))
            return res.status(429).json({ message })
        }

        return next()
    }
}
