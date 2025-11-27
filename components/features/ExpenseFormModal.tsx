import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { appId } from '@/lib/firebase';

interface ExpenseFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
}

const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({ isOpen, onClose, projectId }) => {
    const { db, userId } = useFirestore();
    const [amount, setAmount] = useState('');
    const [desc, setDesc] = useState('');
    const [cat, setCat] = useState('Labor');

    const handleSubmit = async () => {
        if (!amount || !desc || !db || !userId) return;
        try {
            await addDoc(collection(db, `/artifacts/${appId}/public/data/expenses`), {
                projectId,
                amount: Number(amount),
                description: desc,
                category: cat,
                date: new Date().toISOString().split('T')[0],
                userId,
                createdAt: serverTimestamp()
            });
            onClose();
            setAmount('');
            setDesc('');
            setCat('Labor');
        } catch (e) {
            console.error("Error adding expense:", e);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Log New Expense">
            <div className="grid gap-5 py-4">
                <Input
                    label="Amount ($)"
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                />
                <Input
                    label="Description"
                    value={desc}
                    onChange={e => setDesc(e.target.value)}
                    placeholder="e.g. Server costs"
                />
                <Select
                    label="Category"
                    value={cat}
                    onChange={e => setCat(e.target.value)}
                    options={[
                        { value: 'Labor', label: 'Labor' },
                        { value: 'Materials', label: 'Materials' },
                        { value: 'Software', label: 'Software' },
                        { value: 'Travel', label: 'Travel' }
                    ]}
                />
            </div>
            <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={onClose}>Cancel</Button>
                <Button onClick={handleSubmit}>Add Expense</Button>
            </div>
        </Modal>
    );
};

export default ExpenseFormModal;
