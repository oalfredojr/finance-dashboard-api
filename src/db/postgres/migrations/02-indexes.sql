-- Listagens, dashboard e checagem de posse sempre filtram por user_id e
-- ordenam/filtram por date; sem índice isso vira seq scan conforme a
-- tabela cresce.
CREATE INDEX IF NOT EXISTS idx_transactions_user_id_date
    ON transactions (user_id, date DESC);
