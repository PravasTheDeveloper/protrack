'use client';

import React, { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { addDoc, collection, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { appId } from '@/lib/firebase';
import { Workfolder } from '@/hooks/useFirestoreSync';

interface WorkfolderFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    workfolderToEdit?: Workfolder | null;
}

export default function WorkfolderFormModal({ isOpen, onClose, workfolderToEdit }: WorkfolderFormModalProps) {
    const { db, userId } = useFirestore();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (workfolderToEdit) {
            setName(workfolderToEdit.name);
            setDescription(workfolderToEdit.description);
        } else {
            setName('');
            setDescription('');
        }
    }, [workfolderToEdit, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!db || !userId) return;

        setLoading(true);
        try {
            const workfolderData = {
                name,
                description,
                userId,
                updatedAt: serverTimestamp(),
            };

            if (workfolderToEdit) {
                const docRef = doc(db, `/artifacts/${appId}/public/data/workfolders`, workfolderToEdit.id);
                await updateDoc(docRef, workfolderData);
            } else {
                await addDoc(collection(db, `/artifacts/${appId}/public/data/workfolders`), {
                    ...workfolderData,
                    createdAt: serverTimestamp(),
                });
            }
            onClose();
        } catch (error) {
            console.error("Error saving workfolder:", error);
            alert("Failed to save workfolder. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={workfolderToEdit ? "Edit Workfolder" : "New Workfolder"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Workfolder Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Marketing Campaign"
                    required
                />
                <Input
                    label="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of the workfolder"
                />
                <div className="flex justify-end gap-3 mt-6">
                    <Button variant="secondary" type="button" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? 'Saving...' : (workfolderToEdit ? 'Update Workfolder' : 'Create Workfolder')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
