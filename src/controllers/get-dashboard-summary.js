import { GetDashboardSummaryUseCase } from '../use-cases/get-dashboard-summary.js'
import { badRequest, ok, serverError } from '../helpers/http-helper.js'
import { isValidUuid, parseMonthYearFilter } from '../helpers/validation.js'

export class GetDashboardSummaryController {
    async execute(httpRequest) {
        try {
            const { userId } = httpRequest.params
            const { month, year } = httpRequest.query

            if (!isValidUuid(userId)) {
                return badRequest({ message: 'Invalid userId format' })
            }

            const filters = parseMonthYearFilter({ month, year })
            if (filters === null) {
                return badRequest({ message: 'Invalid month/year filter' })
            }

            const getDashboardSummaryUseCase = new GetDashboardSummaryUseCase()
            const summary = await getDashboardSummaryUseCase.execute(
                userId,
                filters,
            )

            return ok(summary)
        } catch (error) {
            console.error(error)
            return serverError()
        }
    }
}
