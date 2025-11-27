'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import { X, UserPlus, Send, Loader2, User } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { appId } from '@/lib/firebase';
import { Team, UserProfile } from '@/hooks/useFirestoreSync';
import UserSearch from './UserSearch';

interface AddMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    team: Team;
}

export default function AddMemberModal({ isOpen, onClose, team }: AddMemberModalProps) {
    const { db, user, userProfile } = useFirestore();
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(false);

    const handleInvite = async () => {
        if (!db || !user || !selectedUser) return;

        setLoading(true);
        try {
            const invitationsPath = `/artifacts/${appId}/public/data/invitations`;

            await addDoc(collection(db, invitationsPath), {
                teamId: team.id,
                teamName: team.name,
                inviterId: user.uid,
                inviterName: userProfile?.displayName || user.displayName || 'A user',
                inviteeId: selectedUser.uid,
                inviteeEmail: selectedUser.email,
                status: 'pending',
                createdAt: serverTimestamp(),
            });

            setSelectedUser(null);
            onClose();
            alert(`Invitation sent to ${selectedUser.displayName || selectedUser.email}`);
        } catch (error) {
            console.error("Error sending invitation:", error);
            alert("Failed to send invitation.");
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
                        <UserPlus className="h-5 w-5 text-[#28C76A]" /> Invite to {team.name}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {!selectedUser ? (
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Search User</label>
                            <UserSearch
                                onSelect={setSelectedUser}
                                excludeUserIds={team.members.map(m => m.userId || '')}
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 flex items-center gap-4">
                                <div className="h-12 w-12 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                                    {selectedUser.photoURL ? (
                                        <img src={selectedUser.photoURL} alt={selectedUser.displayName} className="h-full w-full object-cover" />
                                    ) : (
                                        <User className="h-6 w-6 text-slate-400" />
                                    )}
                                </div>
                                <div>
                                    <p className="font-medium text-white">{selectedUser.displayName || selectedUser.username}</p>
                                    <p className="text-sm text-slate-400">{selectedUser.email}</p>
                                    <p className="text-xs text-[#28C76A] mt-1">{selectedUser.role || 'Member'}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedUser(null)}
                                    className="ml-auto text-slate-400 hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex justify-end pt-2">
                                <Button onClick={handleInvite} disabled={loading}>
                                    {loading ? (
                                        <>Sending <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                                    ) : (
                                        <>Send Invitation <Send className="ml-2 h-4 w-4" /></>
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
