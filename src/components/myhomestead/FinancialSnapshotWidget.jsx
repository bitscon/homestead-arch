import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { DollarSign, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

export default function FinancialSnapshotWidget({ transactions, isLoading }) {
  const financialSummary = useMemo(() => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    
    const thisMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    });

    const income = thisMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const expenses = thisMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const netBalance = income - expenses;
    
    return { income, expenses, netBalance, transactionCount: thisMonthTransactions.length };
  }, [transactions]);

  if (isLoading) {
    return (
      <Card className="shadow-lg border-green-100">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
          <CardTitle>Financial Snapshot</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-green-100">
      <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <DollarSign className="w-6 h-6 text-green-600" />
            This Month's Finances
          </CardTitle>
          <Link to={createPageUrl("HomesteadBalance")}>
            <Button variant="outline" size="sm">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="text-center">
            <div className={`text-3xl font-bold ${financialSummary.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${Math.abs(financialSummary.netBalance).toFixed(2)}
            </div>
            <p className="text-sm text-gray-600">
              {financialSummary.netBalance >= 0 ? 'Net Positive' : 'Net Deficit'}
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
                <TrendingUp className="w-4 h-4" />
                <span className="font-semibold">Income</span>
              </div>
              <div className="text-lg font-bold text-green-700">
                ${financialSummary.income.toFixed(2)}
              </div>
            </div>
            
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="flex items-center justify-center gap-1 text-red-600 mb-1">
                <TrendingDown className="w-4 h-4" />
                <span className="font-semibold">Expenses</span>
              </div>
              <div className="text-lg font-bold text-red-700">
                ${financialSummary.expenses.toFixed(2)}
              </div>
            </div>
          </div>
          
          <div className="text-center text-sm text-gray-500">
            {financialSummary.transactionCount} transactions this month
          </div>
        </div>
      </CardContent>
    </Card>
  );
}