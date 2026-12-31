import { PostgresGetUserByEmailRepository } from '../repositories/postgres/get-user-by-email.js'
import { EmailAlreadyExistsError } from '../errors/user.js'

// Lança EmailAlreadyExistsError se o e-mail já estiver em uso por outro
// usuário. Na atualização, o próprio dono (currentUserId) pode manter o
// e-mail atual.
export const ensureEmailIsAvailable = async (email, currentUserId = null) => {
    const getUserByEmailRepository = new PostgresGetUserByEmailRepository()
    const userWithEmail = await getUserByEmailRepository.execute(email)

    if (userWithEmail && userWithEmail.id !== currentUserId) {
        throw new EmailAlreadyExistsError(email)
    }
}
