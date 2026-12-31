import express from 'express'
import { CreateUserController } from '../controllers/create-user.js'
import { LoginController } from '../controllers/login.js'
import { controllerHandler } from '../helpers/http-helper.js'
import { createRateLimiter } from '../middlewares/rate-limit.js'

const router = express.Router()

// Limites por IP contra força bruta no login e spam de cadastro.
// Ajustáveis por variável de ambiente sem mexer no código.
const loginRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
    message: 'Too many login attempts, please try again later.',
})

const registerRateLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: Number(process.env.REGISTER_RATE_LIMIT_MAX) || 10,
    message: 'Too many registration attempts, please try again later.',
})

// Register new user
router.post(
    '/register',
    registerRateLimiter,
    controllerHandler(CreateUserController),
)

// Login user
router.post('/login', loginRateLimiter, controllerHandler(LoginController))

export default router
