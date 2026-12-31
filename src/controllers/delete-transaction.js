import { DeleteTransactionUseCase } from '../use-cases/delete-transaction.js'
import {
    badRequest,
    notFound,
    ok,
    serverError,
} from '../helpers/http-helper.js'
import { isValidUuid } from '../helpers/validation.js'

export class DeleteTransactionController {
    async execute(httpRequest) {
        try {
            const { transactionId } = httpRequest.params

            if (!isValidUuid(transactionId)) {
                return badRequest({ message: 'Invalid transactionId format' })
            }

            const deleteTransactionUseCase = new DeleteTransactionUseCase()
            const deletedTransaction = await deleteTransactionUseCase.execute(
                transactionId,
                httpRequest.user.id,
            )

            if (!deletedTransaction) {
                return notFound({ message: 'Transaction not found' })
            }

            return ok({
                message: 'Transaction deleted successfully',
                transaction: deletedTransaction,
            })
        } catch (error) {
            console.error(error)
            if (error.message === 'Transaction not found') {
                return notFound({ message: error.message })
            }
            return serverError()
        }
    }
}
