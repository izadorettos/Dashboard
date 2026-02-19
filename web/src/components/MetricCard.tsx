import React from 'react';
import { formatCurrencyBRL } from '../utils';
import { Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value?: number;
    type?: 'income' | 'expense' | 'balance';
    trend?: {
        value: number;
        label: string;
    };
    isLoading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
    title,
    value,
    type = 'balance',
    trend,
    isLoading = false
}) => {
    const config = {
        income: {
            text: 'text-emerald-600',
            bg: 'bg-emerald-50',
            border: 'border-emerald-100',
            icon: <ArrowUpRight className="w-4 h-4 text-emerald-600" />
        },
        expense: {
            text: 'text-rose-600',
            bg: 'bg-rose-50',
            border: 'border-rose-100',
            icon: <ArrowDownRight className="w-4 h-4 text-rose-600" />
        },
        balance: {
            text: 'text-blue-600',
            bg: 'bg-blue-50',
            border: 'border-blue-100',
            icon: <Wallet className="w-4 h-4 text-blue-600" />
        },
    }[type];

    if (isLoading) {
        return (
            <div className="p-6 rounded-[20px] bg-white border border-slate-200/60 shadow-sm animate-pulse">
                <div className="h-4 w-24 bg-slate-100 rounded-full mb-4"></div>
                <div className="h-10 w-40 bg-slate-100 rounded-full mb-4"></div>
                <div className="h-4 w-32 bg-slate-50 rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="p-6 rounded-[20px] bg-white border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 group">
            <div className="flex justify-between items-start mb-4">
                <span className="text-[13px] font-semibold text-slate-500 tracking-tight uppercase">{title}</span>
                <div className={`p-2.5 rounded-xl ${config.bg} ${config.border} group-hover:scale-110 transition-transform duration-300`}>
                    {config.icon}
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <h3 className={`text-2xl font-bold tracking-tight text-slate-900`}>
                    {value !== undefined ? formatCurrencyBRL(value) : '---'}
                </h3>

                {trend && (
                    <div className="flex items-center gap-1.5 mt-2">
                        <span className={`flex items-center text-xs font-bold px-1.5 py-0.5 rounded-md ${trend.value >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                            }`}>
                            {trend.value >= 0 ? '+' : ''}{trend.value}%
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{trend.label}</span>
                    </div>
                )}
            </div>
        </div>
    );
};


