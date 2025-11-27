'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import Input from '@/components/ui/Input';
import { Search, User, Loader2 } from 'lucide-react';
import { UserProfile } from '@/hooks/useFirestoreSync';

interface UserSearchProps {
    onSelect: (user: UserProfile) => void;
    excludeUserIds?: string[];
}

export default function UserSearch({ onSelect, excludeUserIds = [] }: UserSearchProps) {
    const { db } = useFirestore();
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!db || !searchTerm.trim()) return;

        setLoading(true);
        setSearched(true);
        try {
            // Search by email
            const usersRef = collection(db, 'users');
            const qEmail = query(usersRef, where('email', '==', searchTerm.trim()), limit(5));
            const qUsername = query(usersRef, where('username', '==', searchTerm.trim()), limit(5));

            const [emailSnap, usernameSnap] = await Promise.all([
                getDocs(qEmail),
                getDocs(qUsername)
            ]);

            const foundUsers: UserProfile[] = [];
            const seenIds = new Set<string>();

            const processDoc = (doc: any) => {
                const data = doc.data() as UserProfile;
                // Exclude users if needed (e.g. already in team)
                if (!excludeUserIds.includes(data.uid) && !seenIds.has(data.uid)) {
                    foundUsers.push(data);
                    seenIds.add(data.uid);
                }
            };

            emailSnap.forEach(processDoc);
            usernameSnap.forEach(processDoc);

            setResults(foundUsers);
        } catch (error) {
            console.error("Error searching users:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <form onSubmit={handleSearch} className="relative">
                <Input
                    label="Search User"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter email or username"
                    icon={Search}
                />
                <button
                    type="submit"
                    className="absolute right-2 top-8 p-1 text-slate-400 hover:text-white"
                    disabled={loading}
                >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                </button>
            </form>

            {searched && (
                <div className="space-y-2">
                    <p className="text-xs text-slate-400">Search Results</p>
                    {results.length === 0 ? (
                        <p className="text-sm text-slate-500 italic">No users found.</p>
                    ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                            {results.map((user) => (
                                <div
                                    key={user.uid}
                                    onClick={() => {
                                        onSelect(user);
                                        setSearchTerm('');
                                        setResults([]);
                                        setSearched(false);
                                    }}
                                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 cursor-pointer transition-colors border border-transparent hover:border-slate-700"
                                >
                                    <div className="h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                                        {user.photoURL ? (
                                            <img src={user.photoURL} alt={user.displayName} className="h-full w-full object-cover" />
                                        ) : (
                                            <User className="h-5 w-5 text-slate-400" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{user.displayName || user.username}</p>
                                        <p className="text-xs text-slate-400 truncate">{user.email}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
