import { PostgresGetDashboardSummaryRepository } from '../repositories/postgres/get-dashboard-summary.js'

export class GetDashboardSummaryUseCase {
    async execute(userId, filters = {}) {
        return new PostgresGetDashboardSummaryRepository().execute(
            userId,
            filters,
        )
    }
}
