import { PostgresUpdateUserRepository } from '../repositories/postgres/update-user.js'
import { PostgresGetUserByIdRepository } from '../repositories/postgres/get-user-by-id.js'
import { ensureEmailIsAvailable } from './ensure-email-is-available.js'
import { EmailAlreadyExistsError } from '../errors/user.js'
import { hashPassword } from '../helpers/password.js'
import { normalizeEmail, trimName } from '../helpers/validation.js'

// Defesa em profundidade: mesmo que algo passe pelo controller, só estes
// campos chegam ao repositório (nunca id, por exemplo).
const ALLOWED_FIELDS = ['first_name', 'last_name', 'email', 'password']

export class UpdateUserUseCase {
    async execute(userId, updateUserParams) {
        const getUserByIdRepository = new PostgresGetUserByIdRepository()
        const user = await getUserByIdRepository.execute(userId)

        if (!user) {
            return null
        }

        const paramsToUpdate = {}
        for (const field of ALLOWED_FIELDS) {
            if (updateUserParams[field] !== undefined) {
                paramsToUpdate[field] = updateUserParams[field]
            }
        }

        if (paramsToUpdate.first_name !== undefined) {
            paramsToUpdate.first_name = trimName(paramsToUpdate.first_name)
        }
        if (paramsToUpdate.last_name !== undefined) {
            paramsToUpdate.last_name = trimName(paramsToUpdate.last_name)
        }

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
        try {
            return await updateUserRepository.execute(userId, paramsToUpdate)
        } catch (error) {
            // Corrida entre a checagem acima e o UPDATE: o UNIQUE do
            // banco é a garantia final contra e-mail duplicado.
            if (error.code === '23505') {
                throw new EmailAlreadyExistsError(paramsToUpdate.email)
            }
            throw error
        }
    }
}
