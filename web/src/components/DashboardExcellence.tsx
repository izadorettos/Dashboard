import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MetricCard } from './MetricCard';
import { SpendingDonutChart } from './SpendingDonutChart';
import { BalanceHistoryLineChart } from './BalanceHistoryLineChart';
import { Wallet } from 'lucide-react';
import type { DashboardSummary, BalancePoint } from '../types/finance';

import { transformCategorySpending } from '../utils';
import { fetchDashboardData, createTransaction, deleteTransaction } from '../api';
import { X, Trash2 } from 'lucide-react';

const Dashboard: React.FC = () => {
    const [filterDate, setFilterDate] = useState({ start: '2026-01-01', end: '2026-01-31' });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        type: 'expense' as 'income' | 'expense',
        category_id: 1, // Default to Alimentação or appropriate ID
        date: new Date().toISOString().split('T')[0]
    });

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['dashboardData'], // Removed filterDate from key since we filter client-side now
        queryFn: () => fetchDashboardData(),
    });

    const filteredTransactions = useMemo(() => {
        if (!data?.transactions) return [];
        return data.transactions.filter(t => {
            if (!filterDate.start || !filterDate.end) return true;
            return t.date >= filterDate.start && t.date <= filterDate.end;
        });
    }, [data, filterDate]);

    const summary = useMemo(() => {
        let income = 0;
        let expense = 0;

        filteredTransactions.forEach(t => {
            const val = Number(t.amount);
            // Case-insensitive check just in case "Income" vs "income"
            if (t.type?.toLowerCase() === 'income') {
                income += val;
            } else {
                expense += Math.abs(val);
            }
        });

        // Calculate initial balance from history or just use sum? 
        // For simple view, balance = income - expense (in this period) + carry over?
        // User asked for "totalIncomes and totalExpenses calculated on the filtered array".
        // Balance usually implies "current absolute balance". 
        // If we filter, "Available Balance" might mean "Net Result of Period" or "End Balance".
        // Let's assume Net Result for period + previous balance? 
        // Actually, usually dashboards show:
        // Income (Period), Expense (Period), Balance (Current Total).
        // But user asked to calculate on FILTERED array.
        // Let's make Balance = Income - Expense for the period to be consistent with "filtering".

        return {
            totalIncome: income,
            totalExpense: expense,
            balance: income - expense
        };
    }, [filteredTransactions]);

    const chartData = useMemo(() => {
        // Recalculate charts based on filteredTransactions
        const categoryMap: { [key: string]: number } = {};
        const historyMap: { [key: string]: number } = {};

        filteredTransactions.forEach(t => {
            const val = Number(t.amount);

            // Categories
            if (t.type === 'expense') {
                categoryMap[t.category] = (categoryMap[t.category] || 0) + Math.abs(val);
            }

            // History
            const date = t.date.split(' ')[0];
            historyMap[date] = (historyMap[date] || 0) + val;
        });

        const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#10B981', '#EC4899'];
        const categories = Object.keys(categoryMap).map((cat, index) => ({
            name: cat,
            value: categoryMap[cat],
            color: colors[index % colors.length]
        }));

        const sortedDates = Object.keys(historyMap).sort();
        let runningBalance = 0;
        const history = sortedDates.map(date => {
            runningBalance += historyMap[date];
            return { date, balance: runningBalance };
        });

        return { categories, history };
    }, [filteredTransactions]);

    const handleCreateTransaction = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.description || !formData.amount) return;

        try {
            // STRICT: Force type='income' if category is Salary (checking name or ID 1/5)
            // User specifically asked: "if selecting category 'Salário', sent category_id be 1 and type be 'income'"
            const isSalary = Number(formData.category_id) === 1 || Number(formData.category_id) === 5 || categories.find(c => c.id === Number(formData.category_id))?.name === 'Salário';

            const finalType = isSalary ? 'income' : formData.type;
            const finalCategoryId = isSalary ? 1 : Number(formData.category_id); // Force ID 1 as requested

            await createTransaction({
                description: formData.description,
                amount: Number(formData.amount),
                type: finalType,
                category_id: finalCategoryId,
                date: formData.date
            });

            // Success
            setIsModalOpen(false);
            setFormData({
                description: '',
                amount: '',
                type: 'expense',
                category_id: 1,
                date: new Date().toISOString().split('T')[0]
            });
            refetch(); // Update data
        } catch (error) {
            console.error("Failed to save", error);
            alert("Erro ao salvar transação");
        }
    };

    if (error) return <div className="p-8 text-rose-500">Erro ao carregar dados do dashboard.</div>;

    const categories = [
        { id: 1, name: 'Alimentação' },
        { id: 2, name: 'Moradia' },
        { id: 3, name: 'Transporte' },
        { id: 4, name: 'Lazer' },
        { id: 5, name: 'Salário' }
    ];

    return (
        <div className="p-8 max-w-[1400px] mx-auto min-h-screen relative">
            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900">Nova Transação</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateTransaction} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    placeholder="Ex: Supermercado"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                                    <input
                                        type="number"
                                        required
                                        step="0.01"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        placeholder="0.00"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value as 'income' | 'expense' })}
                                    >
                                        <option value="expense">Despesa</option>
                                        <option value="income">Receita</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                                        value={formData.category_id}
                                        onChange={e => {
                                            const newCatId = Number(e.target.value);
                                            const selectedCat = categories.find(c => c.id === newCatId);
                                            // Auto-set type to 'income' if category is 'Salário' (robust to ID changes)
                                            const newType = (selectedCat?.name === 'Salário') ? 'income' : formData.type;

                                            setFormData({
                                                ...formData,
                                                category_id: newCatId,
                                                type: newType
                                            });
                                        }}
                                    >
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10 mt-2"
                            >
                                Salvar Transação
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* SaaS Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
                        Painel Financeiro
                    </h1>
                    <p className="text-slate-500 font-medium">
                        Bem-vindo de volta! Aqui está o que está acontecendo com suas finanças.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200/60">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Período</span>
                        <div className="flex items-center gap-2">
                            <input
                                type="date"
                                value={filterDate.start}
                                onChange={(e) => setFilterDate(prev => ({ ...prev, start: e.target.value }))}
                                className="text-sm font-semibold text-slate-600 bg-transparent border-none focus:ring-0 p-0 outline-none w-28"
                            />
                            <span className="text-slate-300">→</span>
                            <input
                                type="date"
                                value={filterDate.end}
                                onChange={(e) => setFilterDate(prev => ({ ...prev, end: e.target.value }))}
                                className="text-sm font-semibold text-slate-600 bg-transparent border-none focus:ring-0 p-0 outline-none w-28"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors shadow-saas"
                    >
                        Nova Transação
                    </button>
                </div>
            </div>

            {/* Metric Cards Grid - SaaS Style */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <MetricCard
                    title="Saldo Disponível"
                    value={data?.summary.balance}
                    type="balance"
                    trend={{ value: 2.5, label: 'vs. mês passado' }}
                    isLoading={isLoading}
                />
                <MetricCard
                    title="Receitas"
                    value={data?.summary.totalIncome}
                    type="income"
                    trend={{ value: 12, label: 'este mês' }}
                    isLoading={isLoading}
                />
                <MetricCard
                    title="Despesas"
                    value={data?.summary.totalExpense}
                    type="expense"
                    trend={{ value: -5.2, label: 'economia de custo' }}
                    isLoading={isLoading}
                />
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">Evolução do Saldo</h3>
                            <p className="text-sm text-slate-500 font-medium">Fluxo de caixa nos últimos 30 dias</p>
                        </div>
                    </div>
                    <div className="h-[350px]">
                        <BalanceHistoryLineChart data={chartData.history} />
                    </div>
                </div>

                <div className="lg:col-span-4 bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm">
                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-slate-900">Gastos por Categoria</h3>
                        <p className="text-sm text-slate-500 font-medium">Distribuição percentual</p>
                    </div>
                    <div className="h-[350px] flex items-center justify-center">
                        <SpendingDonutChart data={chartData.categories} />
                    </div>
                </div>
            </div>

            {/* Extrato / Transactions List */}
            <div className="mt-8 bg-white p-8 rounded-[24px] border border-slate-200/60 shadow-sm mb-12">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Extrato de Transações</h3>
                        <p className="text-sm text-slate-500 font-medium">Histórico completo de receitas e despesas</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="pb-4 text-sm font-semibold text-slate-400 uppercase tracking-wider pl-4">Data</th>
                                <th className="pb-4 text-sm font-semibold text-slate-400 uppercase tracking-wider">Descrição</th>
                                <th className="pb-4 text-sm font-semibold text-slate-400 uppercase tracking-wider">Categoria</th>
                                <th className="pb-4 text-sm font-semibold text-slate-400 uppercase tracking-wider">Tipo</th>
                                <th className="pb-4 text-sm font-semibold text-slate-400 uppercase tracking-wider text-right">Valor</th>
                                <th className="pb-4 text-sm font-semibold text-slate-400 uppercase tracking-wider text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/60">
                            {data?.transactions?.map((t: any) => (
                                <tr key={t.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <td className="py-4 pl-4 text-sm font-medium text-slate-600">
                                        {new Date(t.date).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="py-4 text-sm font-semibold text-slate-900">
                                        {t.description}
                                    </td>
                                    <td className="py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                            {t.category}
                                        </span>
                                    </td>
                                    <td className="py-4 text-sm text-slate-500 capitalize">
                                        {t.type === 'income' ? 'Receita' : 'Despesa'}
                                    </td>
                                    <td className={`py-4 text-sm font-bold text-right ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        {t.type === 'income' ? '+' : '-'} {Math.abs(t.amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </td>
                                    <td className="py-4 text-center">
                                        <button
                                            onClick={async () => {
                                                if (confirm('Tem certeza que deseja excluir esta transação?')) {
                                                    await deleteTransaction(t.id);
                                                    refetch();
                                                }
                                            }}
                                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                            title="Excluir"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {(!data?.transactions || data.transactions.length === 0) && (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                                        Nenhuma transação encontrada neste período.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Empty State */}
            {!isLoading && data?.summary.totalIncome === 0 && data?.summary.totalExpense === 0 && (
                <div className="mt-12 p-20 bg-white rounded-[32px] border border-dashed border-slate-200 text-center shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Wallet className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Sem dados no período</h3>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                        Não encontramos transações para as datas selecionadas. Tente ampliar seu filtro de busca.
                    </p>
                </div>
            )}
        </div>


    );
};

export default Dashboard;
