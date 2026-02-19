import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { DashboardStats } from '../types/types';

const fetchDashboardStats = async (): Promise<DashboardStats> => {
    const response = await fetch('http://localhost:8000/transactions/stats');
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    return response.json();
};

const Dashboard: React.FC = () => {
    const { data, isLoading, error } = useQuery<DashboardStats>({
        queryKey: ['dashboardStats'],
        queryFn: fetchDashboardStats,
    });

    if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
    if (error) return <div className="flex items-center justify-center h-screen text-red-500">Error loading dashboard</div>;

    const stats = data?.summary;
    const categoriesData = data?.categories || [];

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Finance Dashboard</h1>
                <p className="text-gray-500">Overview of your personal finances</p>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                    title="Total Income"
                    value={stats?.totalIncome || 0}
                    color="text-emerald-600"
                    bgColor="bg-emerald-50"
                />
                <StatCard
                    title="Total Expenses"
                    value={stats?.totalExpense || 0}
                    color="text-rose-600"
                    bgColor="bg-rose-50"
                />
                <StatCard
                    title="Net Balance"
                    value={stats?.balance || 0}
                    color={stats?.balance && stats.balance >= 0 ? "text-blue-600" : "text-rose-600"}
                    bgColor="bg-blue-50"
                />
            </div>

            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-semibold mb-6 text-gray-700">Expenses by Category</h2>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categoriesData}
                                cx="50%"
                                cy="50%"
                                innerRadius={80}
                                outerRadius={120}
                                paddingAngle={5}
                                dataKey="total"
                                nameKey="category"
                            >
                                {categoriesData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: number) => [`$${value.toFixed(2)}`, 'Total']}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

interface StatCardProps {
    title: string;
    value: number;
    color: string;
    bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, color, bgColor }) => (
    <div className={`p-6 rounded-2xl shadow-sm border border-gray-100 bg-white`}>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <p className={`text-2xl font-bold ${color}`}>
            ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <div className={`mt-4 h-1 w-full rounded-full ${bgColor}`}>
            <div className={`h-1 rounded-full ${color.replace('text', 'bg')}`} style={{ width: '60%' }}></div>
        </div>
    </div>
);

export default Dashboard;
