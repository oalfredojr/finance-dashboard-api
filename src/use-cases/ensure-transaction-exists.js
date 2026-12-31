import { PostgresGetTransactionsRepository } from '../repositories/postgres/get-transactions.js'

// Lança 'Transaction not found' se a transação não existir ou não
// pertencer ao usuário (a busca já é filtrada pelo user_id).
export const ensureTransactionExists = async (transactionId, userId) => {
    const getTransactionsRepository = new PostgresGetTransactionsRepository()
    const existingTransaction = await getTransactionsRepository.execute(
        userId,
        { id: transactionId },
    )

    if (!existingTransaction || existingTransaction.length === 0) {
        throw new Error('Transaction not found')
    }
}
