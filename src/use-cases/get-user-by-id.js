import { PostgresGetUserByIdRepository } from '../repositories/postgres/get-user-by-id.js'

export class GetUserByIdUseCase {
    async execute(userId) {
        return new PostgresGetUserByIdRepository().execute(userId)
    }
}
