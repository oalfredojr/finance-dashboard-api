import { v4 as uuidv4 } from 'uuid'
import { PostgresCreateUserRepository } from '../repositories/postgres/create-user.js'
import { EmailAlreadyExistsError } from '../errors/user.js'
import { ensureEmailIsAvailable } from './ensure-email-is-available.js'
import { hashPassword } from '../helpers/password.js'
import { normalizeEmail, trimName } from '../helpers/validation.js'

export class CreateUserUseCase {
    async execute(createUserParams) {
        const email = normalizeEmail(createUserParams.email)

        await ensureEmailIsAvailable(email)

        const user = {
            first_name: trimName(createUserParams.first_name),
            last_name: trimName(createUserParams.last_name),
            email,
            id: uuidv4(),
            password: await hashPassword(createUserParams.password),
        }

        const createUserRepository = new PostgresCreateUserRepository()

        try {
            return await createUserRepository.execute(user)
        } catch (error) {
            // Corrida entre a checagem acima e o INSERT: o UNIQUE do
            // banco é a garantia final contra e-mail duplicado.
            if (error.code === '23505') {
                throw new EmailAlreadyExistsError(email)
            }
            throw error
        }
    }
}
