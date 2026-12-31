import { GetTransactionsUseCase } from '../use-cases/get-transactions.js'
import { badRequest, ok, serverError } from '../helpers/http-helper.js'
import {
    isValidTransactionType,
    isValidUuid,
    parseMonthYearFilter,
} from '../helpers/validation.js'

export class GetTransactionsController {
    async execute(httpRequest) {
        try {
            const { userId } = httpRequest.params
            const { type, month, year, limit } = httpRequest.query

            if (!isValidUuid(userId)) {
                return badRequest({ message: 'Invalid userId format' })
            }

            const filters = {}

            if (type) {
                if (!isValidTransactionType(type)) {
                    return badRequest({
                        message: 'Invalid transaction type filter',
                    })
                }
                filters.type = type
            }

            const monthYearFilter = parseMonthYearFilter({ month, year })
            if (monthYearFilter === null) {
                return badRequest({ message: 'Invalid month/year filter' })
            }
            Object.assign(filters, monthYearFilter)

            if (limit) {
                const limitNum = parseInt(limit, 10)
                if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
                    return badRequest({
                        message: 'Limit must be between 1 and 100',
                    })
                }
                filters.limit = limitNum
            }

            const getTransactionsUseCase = new GetTransactionsUseCase()
            const transactions = await getTransactionsUseCase.execute(
                userId,
                filters,
            )

            return ok(transactions)
        } catch (error) {
            console.error(error)
            return serverError()
        }
    }
}
