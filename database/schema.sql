-- Database Schema for Personal Finance Dashboard

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    type VARCHAR(10) CHECK (type IN ('income', 'expense')) NOT NULL,
    color VARCHAR(20), -- For frontend visualization
    icon VARCHAR(50)
);

-- Transactions Table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    vlr_transaction DECIMAL(19,4) NOT NULL,
    dt_transaction DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Initial Data for Testing
INSERT INTO categories (name, type, color, icon) VALUES 
('Salary', 'income', '#10B981', 'briefcase'),
('Freelance', 'income', '#34D399', 'laptop'),
('Food', 'expense', '#EF4444', 'utensils'),
('Rent', 'expense', '#F59E0B', 'home'),
('Transport', 'expense', '#3B82F6', 'car'),
('Entertainment', 'expense', '#8B5CF6', 'gaming'),
('Others', 'expense', '#6B7280', 'tag');
