import type { DashboardSummary, BalancePoint } from './types/finance';

export const mapTransaction = (data: any) => {
    return {
        description: data.description,
        amount: Number(data.amount), // Ensure number
        category: data.category || 'Sem Categoria',
        // Support both potential column names just in case
        date: data.transaction_date || data.date || '',
        type: data.type,
        id: Number(data.id)
    };
};

export const fetchDashboardData = async () => {
    const response = await fetch('http://localhost/Dashboard/api/index.php');
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const rawData = await response.json();

    if (!Array.isArray(rawData) || (rawData as any).error) {
        console.error("API Error:", (rawData as any).error);
        return {
            summary: { totalIncome: 0, totalExpense: 0, balance: 0, period: { startDate: '', endDate: '' } },
            categories: [],
            history: []
        };
    }

    // Process using the mapped transaction data
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryMap: { [key: string]: number } = {};
    const historyMap: { [key: string]: number } = {};

    rawData.map(mapTransaction).forEach(t => {
        const amount = t.amount;

        // Use the explicit 'type' from PHP if strictly needed, 
        // or relies on amount sign which is Safer for calculation.
        // But user asked to use 'type'.

        if (t.type === 'income') {
            totalIncome += amount; // Amount is positive
        } else {
            totalExpense += Math.abs(amount); // Amount is negative
        }

        // Categories
        if (t.type === 'expense') {
            const cat = t.category; // Handled in mapTransaction
            categoryMap[cat] = (categoryMap[cat] || 0) + Math.abs(amount);
        }

        // History
        const date = t.date.split(' ')[0];
        historyMap[date] = (historyMap[date] || 0) + amount;
    });

    const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#10B981', '#EC4899'];
    const categories = Object.keys(categoryMap).map((cat, index) => ({
        category: cat,
        total: categoryMap[cat],
        color: colors[index % colors.length]
    }));

    const sortedDates = Object.keys(historyMap).sort();
    let currentBalance = 0;
    const history = sortedDates.map(date => {
        currentBalance += historyMap[date];
        return { date, balance: currentBalance };
    });

    return {
        summary: {
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            period: { startDate: sortedDates[0] || '', endDate: sortedDates[sortedDates.length - 1] || '' }
        },
        categories,
        history,
        transactions: rawData.map(mapTransaction)
    };
};

export const deleteTransaction = async (id: number) => {
    const response = await fetch(`http://localhost/Dashboard/api/index.php?id=${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete transaction');
    }

    return response.json();
};


export const createTransaction = async (transaction: {
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category_id: number;
    date: string;
}) => {
    const response = await fetch('http://localhost/Dashboard/api/index.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(transaction),
    });

    if (!response.ok) {
        throw new Error('Failed to create transaction');
    }

    return response.json();
};
