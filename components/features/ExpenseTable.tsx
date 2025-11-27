import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { Trash } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Expense } from '@/hooks/useFirestoreSync';

interface ExpenseTableProps {
    expenses: Expense[];
    onDeleteExpense: (id: string) => void;
}

const ExpenseTable: React.FC<ExpenseTableProps> = ({ expenses, onDeleteExpense }) => {
    return (
        <Card>
            <div className="flex flex-col space-y-1.5 p-6">
                <h3 className="font-semibold leading-none tracking-tight text-white">Expense History</h3>
            </div>
            <div className="p-6 pt-0">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b [&_tr]:border-slate-800">
                            <tr className="border-b transition-colors hover:bg-slate-800/50 data-[state=selected]:bg-slate-800">
                                <th className="h-12 px-4 align-middle font-medium text-slate-400">Date</th>
                                <th className="h-12 px-4 align-middle font-medium text-slate-400">Description</th>
                                <th className="h-12 px-4 align-middle font-medium text-slate-400">Category</th>
                                <th className="h-12 px-4 align-middle font-medium text-slate-400 text-right">Amount</th>
                                <th className="h-12 px-4 align-middle font-medium text-slate-400 w-[50px]"></th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {expenses.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500 italic">
                                        No expenses logged yet.
                                    </td>
                                </tr>
                            ) : (
                                expenses.map((e) => (
                                    <tr key={e.id} className="border-b border-slate-800 transition-colors hover:bg-slate-800/50">
                                        <td className="p-4 align-middle font-medium text-white">{e.date}</td>
                                        <td className="p-4 align-middle text-slate-300 font-medium">{e.description}</td>
                                        <td className="p-4 align-middle">
                                            <Badge variant="outline">{e.category}</Badge>
                                        </td>
                                        <td className="p-4 align-middle text-right text-white font-mono font-medium">
                                            {formatCurrency(e.amount)}
                                        </td>
                                        <td className="p-4 align-middle">
                                            <button
                                                onClick={() => onDeleteExpense(e.id)}
                                                className="text-slate-500 hover:text-red-400 transition-colors"
                                                title="Delete Expense"
                                            >
                                                <Trash className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Card>
    );
};

export default ExpenseTable;
