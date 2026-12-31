import express from 'express'
import { ensureSelfMiddleware } from '../middlewares/auth.js'
import { CreateTransactionController } from '../controllers/create-transaction.js'
import { GetTransactionsController } from '../controllers/get-transactions.js'
import { UpdateTransactionController } from '../controllers/update-transaction.js'
import { DeleteTransactionController } from '../controllers/delete-transaction.js'
import { GetDashboardSummaryController } from '../controllers/get-dashboard-summary.js'
import { controllerHandler } from '../helpers/http-helper.js'

const router = express.Router()

// Transaction CRUD routes
router.post(
    '/',
    ensureSelfMiddleware,
    controllerHandler(CreateTransactionController),
)

router.get(
    '/user/:userId',
    ensureSelfMiddleware,
    controllerHandler(GetTransactionsController),
)

router.patch('/:transactionId', controllerHandler(UpdateTransactionController))

router.delete('/:transactionId', controllerHandler(DeleteTransactionController))

// Dashboard routes
router.get(
    '/dashboard/:userId',
    ensureSelfMiddleware,
    controllerHandler(GetDashboardSummaryController),
)

export default router
