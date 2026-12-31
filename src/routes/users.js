import express from 'express'
import { ensureSelfMiddleware } from '../middlewares/auth.js'
import { CreateUserController } from '../controllers/create-user.js'
import { GetUserByIdController } from '../controllers/get-user-by-id.js'
import { UpdateUserController } from '../controllers/update-user.js'
import { controllerHandler } from '../helpers/http-helper.js'

const router = express.Router()

router.post('/', controllerHandler(CreateUserController))

router.get(
    '/:userId',
    ensureSelfMiddleware,
    controllerHandler(GetUserByIdController),
)

router.patch(
    '/:userId',
    ensureSelfMiddleware,
    controllerHandler(UpdateUserController),
)

export default router
