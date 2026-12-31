import express from 'express'
import { CreateUserController } from '../controllers/create-user.js'
import { LoginController } from '../controllers/login.js'
import { controllerHandler } from '../helpers/http-helper.js'

const router = express.Router()

// Register new user
router.post('/register', controllerHandler(CreateUserController))

// Login user
router.post('/login', controllerHandler(LoginController))

export default router
