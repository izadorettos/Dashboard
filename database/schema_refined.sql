-- Refined Database Schema (PostgreSQL)
-- Focused on Precision, Integrity, and Scalability

-- Enable UUID extension (PostgreSQL specific)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table: UUID as PK for decentralization and security
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table: Normalization 3NF
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(10) CHECK (type IN ('income', 'expense')) NOT NULL,
    color VARCHAR(20),
    icon VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Accounts Table: Support for multiple financial origins
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    initial_balance DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table: The core ledger
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    amount DECIMAL(19,4) NOT NULL,
    dt_transaction TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: Prevent zero transactions
    CONSTRAINT chk_nonzero_amount CHECK (amount <> 0)
);

-- Strategic Indexes for Performance
CREATE INDEX idx_transactions_user_dt ON transactions(user_id, dt_transaction DESC);
CREATE INDEX idx_transactions_account ON transactions(account_id);
CREATE INDEX idx_users_email ON users(email);

-- View: Calculated Balance per Account
-- Sums initial_balance with all confirmed transactions
CREATE OR REPLACE VIEW vw_account_balances AS
SELECT 
    a.id as account_id,
    a.name as account_name,
    a.user_id,
    (a.initial_balance + COALESCE(SUM(
        CASE 
            WHEN c.type = 'income' THEN t.amount 
            WHEN c.type = 'expense' THEN -t.amount 
            ELSE 0 
        END
    ), 0)) as current_balance
FROM accounts a
LEFT JOIN transactions t ON a.id = t.account_id AND t.status = 'confirmed'
LEFT JOIN categories c ON t.category_id = c.id
GROUP BY a.id, a.name, a.user_id, a.initial_balance;
