/**
 * Domain-Driven Types for Personal Finance
 * Note: Amounts are treated as integers (cents) to avoid floating-point issues.
 */

export type TransactionStatus = 'pending' | 'confirmed';

export type CategoryType = 'income' | 'expense';

export interface Category {
    id: number | string;
    name: string;
    type: CategoryType;
    color: string;
    icon: string;
}

export interface Transaction {
    id: string;
    userId: string;
    accountId: string;
    categoryId: number | string;
    description: string;
    amount: number; // In cents (e.g., 10000 = R$ 100,00)
    date: string; // ISO format
    status: TransactionStatus;
    category?: Category;
}

export interface DashboardSummary {
    totalIncome: number;
    totalExpense: number;
    balance: number;
    period: {
        startDate: string;
        endDate: string;
    };
}

export interface CategorySpending {
    category: string;
    total: number;
    color: string;
}

export interface BalancePoint {
    date: string;
    balance: number;
}
