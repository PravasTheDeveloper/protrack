'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { X, Users, CheckCircle, Loader2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { appId } from '@/lib/firebase';

interface CreateTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateTeamModal({ isOpen, onClose }: CreateTeamModalProps) {
    const { db, user } = useFirestore();
    const [teamName, setTeamName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!db || !user || !teamName.trim()) return;

        setLoading(true);
        try {
            const teamsPath = `/artifacts/${appId}/public/data/teams`;
            await addDoc(collection(db, teamsPath), {
                name: teamName,
                ownerId: user.uid,
                memberIds: [user.uid], // Initialize with owner
                members: [
                    {
                        userId: user.uid,
                        email: user.email,
                        role: 'owner',
                        status: 'active',
                        joinedAt: new Date().toISOString(),
                    }
                ],
                createdAt: serverTimestamp(),
            });
            setTeamName('');
            onClose();
        } catch (error) {
            console.error("Error creating team:", error);
            alert("Failed to create team.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-xl shadow-2xl">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Users className="h-5 w-5 text-[#28C76A]" /> Create New Team
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <Input
                        label="Team Name"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g. Engineering Team"
                        required
                        autoFocus
                    />

                    <div className="flex justify-end pt-2">
                        <Button onClick={handleSubmit} disabled={loading || !teamName.trim()}>
                            {loading ? (
                                <>Creating <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                            ) : (
                                <>Create Team <CheckCircle className="ml-2 h-4 w-4" /></>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
