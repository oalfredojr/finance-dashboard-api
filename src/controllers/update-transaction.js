import { UpdateTransactionUseCase } from '../use-cases/update-transaction.js'
import {
    badRequest,
    notFound,
    ok,
    serverError,
} from '../helpers/http-helper.js'
import {
    hasNoFields,
    isPositiveAmount,
    isValidDate,
    isValidTransactionType,
    isValidUuid,
} from '../helpers/validation.js'

export class UpdateTransactionController {
    async execute(httpRequest) {
        try {
            const { transactionId } = httpRequest.params
            const params = httpRequest.body

            if (!isValidUuid(transactionId)) {
                return badRequest({ message: 'Invalid transactionId format' })
            }

            if (hasNoFields(params)) {
                return badRequest({
                    message: 'At least one field must be provided to update',
                })
            }

            if (params.date && !isValidDate(params.date)) {
                return badRequest({
                    message: 'Invalid date format (use ISO 8601)',
                })
            }

            if (
                params.amount !== undefined &&
                !isPositiveAmount(params.amount)
            ) {
                return badRequest({
                    message: 'Amount must be a positive number',
                })
            }

            if (params.type && !isValidTransactionType(params.type)) {
                return badRequest({ message: 'Invalid transaction type' })
            }

            const updateTransactionUseCase = new UpdateTransactionUseCase()
            const updatedTransaction = await updateTransactionUseCase.execute(
                transactionId,
                httpRequest.user.id,
                params,
            )

            if (!updatedTransaction) {
                return notFound({ message: 'Transaction not found' })
            }

            return ok(updatedTransaction)
        } catch (error) {
            console.error(error)
            if (error.message === 'Transaction not found') {
                return notFound({ message: error.message })
            }
            if (
                error.message.includes('Invalid') ||
                error.message.includes('must be')
            ) {
                return badRequest({ message: error.message })
            }
            return serverError()
        }
    }
}
