-- Remove existing tables to ensure clean slate
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;

-- Create tables if not exist (Minimal structure for dashboard)
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(20) DEFAULT '#CCCCCC'
);

CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50),
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Turn off safe updates just in case
SET SQL_SAFE_UPDATES = 0;

-- Clear previous data
TRUNCATE TABLE transactions;
TRUNCATE TABLE categories;

-- Insert Categories
INSERT INTO categories (name, color) VALUES
('Alimentação', '#EF4444'),
('Moradia', '#F59E0B'),
('Transporte', '#3B82F6'),
('Lazer', '#8B5CF6'),
('Salário', '#10B981');

-- Insert Transactions (Using dots for decimals to prevent MySQL errors)
INSERT INTO transactions (description, amount, category, transaction_date) VALUES
('Salário Mensal', 5000.00, 'Salário', '2026-01-01'),
('Aluguel', -1200.50, 'Moradia', '2026-01-05'),
('Supermercado', -450.75, 'Alimentação', '2026-01-07'),
('Uber', -25.90, 'Transporte', '2026-01-08'),
('Cinema', -60.00, 'Lazer', '2026-01-10'),
('Freelance', 1500.00, 'Salário', '2026-01-15'),
('Restaurante', -120.00, 'Alimentação', '2026-01-18'),
('Combustível', -250.00, 'Transporte', '2026-01-20'),
('Conta de Luz', -180.40, 'Moradia', '2026-01-22'),
('Netflix', -39.90, 'Lazer', '2026-01-25');
