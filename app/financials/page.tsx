'use client';

import React, { useMemo } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import ExpenseTable from '@/components/features/ExpenseTable';
import { DollarSign } from 'lucide-react';
import { deleteDoc, doc } from 'firebase/firestore';
import { appId } from '@/lib/firebase';

export default function Financials() {
    const { expenses, db, isAuthReady } = useFirestore();

    const handleDeleteExpense = async (expenseId: string) => {
        if (!db) return;
        if (confirm('Are you sure you want to delete this expense?')) {
            try {
                await deleteDoc(doc(db, `/artifacts/${appId}/public/data/expenses`, expenseId));
            } catch (error) {
                console.error("Error deleting expense:", error);
            }
        }
    };

    if (!isAuthReady) return <div className="text-white">Loading...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                <div className="h-20 w-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
                    <DollarSign className="h-10 w-10 text-slate-400" />
                </div>
                <h2 className="text-2xl font-bold text-slate-300">Financial Reports</h2>
                <p className="font-medium mt-2 mb-8">Detailed financial breakdown.</p>

                <div className="w-full max-w-4xl">
                    <ExpenseTable
                        expenses={expenses}
                        onDeleteExpense={handleDeleteExpense}
                    />
                </div>
            </div>
        </div>
    );
}
