import { PostgresUpdateUserRepository } from '../repositories/postgres/update-user.js'
import { PostgresGetUserByIdRepository } from '../repositories/postgres/get-user-by-id.js'
import { ensureEmailIsAvailable } from './ensure-email-is-available.js'
import { hashPassword } from '../helpers/password.js'
import { normalizeEmail } from '../helpers/validation.js'

export class UpdateUserUseCase {
    async execute(userId, updateUserParams) {
        const getUserByIdRepository = new PostgresGetUserByIdRepository()
        const user = await getUserByIdRepository.execute(userId)

        if (!user) {
            return null
        }

        const paramsToUpdate = { ...updateUserParams }

        if (paramsToUpdate.email) {
            paramsToUpdate.email = normalizeEmail(paramsToUpdate.email)
            await ensureEmailIsAvailable(paramsToUpdate.email, userId)
        }

        if (paramsToUpdate.password) {
            paramsToUpdate.password = await hashPassword(
                paramsToUpdate.password,
            )
        }

        const updateUserRepository = new PostgresUpdateUserRepository()
        return updateUserRepository.execute(userId, paramsToUpdate)
    }
}
