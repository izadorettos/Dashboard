/**
 * Formats a numeric value (in cents) to BRL currency string.
 */
export const formatCurrencyBRL = (amount: number): string => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(amount / 100);
};

/**
 * Transforms raw API data into Recharts compatible format for donut charts.
 */
export const transformCategorySpending = (data: any[]) => {
    return data.map((item: any) => ({
        name: item.category,
        value: item.total,
        color: item.color
    }));
};

/**
 * Formats dates for display in charts.
 */
export const formatDateShort = (dateString: string): string => {
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
    }).format(new Date(dateString));
};
