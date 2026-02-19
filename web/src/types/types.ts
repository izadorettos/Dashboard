export interface Category {
  id: number;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
}

export interface Transaction {
  id: number;
  user_id: number;
  category_id: number;
  description: string;
  vlr_transaction: number;
  dt_transaction: string;
  created_at: string;
  category_name?: string;
  category_color?: string;
}

export interface DashboardStats {
  summary: {
    totalIncome: number;
    totalExpense: number;
    balance: number;
  };
  categories: {
    category: string;
    total: number;
    color: string;
  }[];
}
