'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { Send, Paperclip, CheckCircle2, Layout } from 'lucide-react';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp as firestoreTimestamp, doc, getDoc } from 'firebase/firestore';
import { ref, push, onValue, off, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import { db, rtdb, appId } from '@/lib/firebase';
import { formatDistanceToNow } from 'date-fns';

interface FeedItem {
    id: string;
    content: string;
    authorId: string;
    authorName: string;
    authorPhotoURL?: string;
    createdAt: any;
    type: 'update' | 'comment';
}

interface ProjectFeedProps {
    projectId: string;
    type: 'update' | 'comment';
}

export default function ProjectFeed({ projectId, type }: ProjectFeedProps) {
    const { user, userProfile } = useFirestore();
    const [items, setItems] = useState<FeedItem[]>([]);
    const [newItemContent, setNewItemContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [userPhotos, setUserPhotos] = useState<Record<string, string>>({});

    useEffect(() => {
        let unsubscribe: () => void;

        if (type === 'update') {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const q = query(
                collection(db, `${projectsPath}/${projectId}/project_updates`),
                orderBy('createdAt', 'desc')
            );

            unsubscribe = onSnapshot(q, async (snapshot) => {
                const fetchedItems = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as FeedItem));
                setItems(fetchedItems);
                fetchUserPhotos(fetchedItems);
            });
        } else {
            // Realtime Database for comments
            const commentsRef = ref(rtdb, `projects/${projectId}/comments`);

            const handleData = (snapshot: any) => {
                const data = snapshot.val();
                if (data) {
                    const fetchedItems = Object.entries(data).map(([key, value]: [string, any]) => ({
                        id: key,
                        ...value,
                        // Handle RTDB timestamp which might be just a number
                        createdAt: value.createdAt ? { toDate: () => new Date(value.createdAt) } : { toDate: () => new Date() }
                    })).sort((a, b) => b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime());

                    setItems(fetchedItems as FeedItem[]);
                    fetchUserPhotos(fetchedItems as FeedItem[]);
                } else {
                    setItems([]);
                }
            };

            onValue(commentsRef, handleData);
            unsubscribe = () => off(commentsRef, 'value', handleData);
        }

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [projectId, type]);

    const fetchUserPhotos = async (fetchedItems: FeedItem[]) => {
        const authorIds = [...new Set(fetchedItems.map(item => item.authorId))];
        const photos: Record<string, string> = {};

        for (const authorId of authorIds) {
            try {
                const userDoc = await getDoc(doc(db, 'users', authorId));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData.photoURL) {
                        photos[authorId] = userData.photoURL;
                    }
                }
            } catch (error) {
                console.error(`Error fetching user photo for ${authorId}:`, error);
            }
        }
        setUserPhotos(prev => ({ ...prev, ...photos }));
    };

    const handleSend = async () => {
        if (!newItemContent.trim() || !user) return;
        setIsLoading(true);

        try {
            // Get user's display info
            const displayPhotoURL = userProfile?.photoURL || user?.photoURL || '';
            const displayName = userProfile?.displayName || userProfile?.username || user?.displayName || user.email?.split('@')[0] || 'Unknown';

            const itemData = {
                content: newItemContent,
                authorId: user.uid,
                authorName: displayName,
                authorPhotoURL: displayPhotoURL,
                type
            };

            if (type === 'update') {
                const projectsPath = `/artifacts/${appId}/public/data/projects`;
                await addDoc(collection(db, `${projectsPath}/${projectId}/project_updates`), {
                    ...itemData,
                    createdAt: firestoreTimestamp()
                });
            } else {
                // RTDB for comments
                const commentsRef = ref(rtdb, `projects/${projectId}/comments`);
                await push(commentsRef, {
                    ...itemData,
                    createdAt: rtdbTimestamp()
                });
            }

            setNewItemContent('');
        } catch (error) {
            console.error(`Error adding ${type}:`, error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            alert(`Failed to add ${type}: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const AvatarImage = ({ item }: { item: FeedItem }) => {
        const [imageError, setImageError] = useState(false);
        // Use stored photoURL or fetch from userPhotos state
        const photoURL = item.authorPhotoURL || userPhotos[item.authorId];

        return (
            <>
                {photoURL && !imageError ? (
                    <img
                        src={photoURL}
                        alt={item.authorName}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-800"
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ring-2 ring-slate-800 shrink-0">
                        <span className="text-white font-bold text-sm">
                            {getInitials(item.authorName)}
                        </span>
                    </div>
                )}
            </>
        );
    };

    const UpdateCard = ({ item }: { item: FeedItem }) => {
        const iconMap = {
            update: <CheckCircle2 size={16} className="text-cyan-400" />,
            comment: <Layout size={16} className="text-blue-400" />,
        };

        return (
            <div className="group relative pl-8 pb-8 last:pb-0">
                {/* Timeline Line */}
                <div className="absolute left-[11px] top-8 bottom-0 w-px bg-slate-700 group-last:hidden" />

                {/* Timeline Dot */}
                <div className="absolute left-0 top-1 h-6 w-6 rounded-full border border-slate-700 bg-slate-800 flex items-center justify-center shadow-lg shadow-black/20 group-hover:border-slate-500 transition-colors">
                    {iconMap[item.type]}
                </div>

                <div className="bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/50 hover:border-slate-600 rounded-xl p-4 transition-all duration-300 backdrop-blur-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <AvatarImage item={item} />
                        <div className="flex-1">
                            <h4 className="font-semibold text-slate-200 text-sm">{item.authorName}</h4>
                            <span className="text-xs text-slate-500">
                                {item.createdAt?.toDate ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                            </span>
                        </div>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>
                </div>
            </div>
        );
    };

    if (type === 'update') {
        return (
            <div className="space-y-4">
                <div className="mt-2">
                    {items.length === 0 ? (
                        <p className="text-slate-500 text-center py-8">No updates yet.</p>
                    ) : (
                        items.map((item) => <UpdateCard key={item.id} item={item} />)
                    )}
                </div>

                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50 focus-within:border-indigo-500/50 focus-within:bg-slate-800/50 transition-all">
                    <textarea
                        className="w-full bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 resize-none min-h-[80px] focus:outline-none"
                        placeholder="Share a project update..."
                        value={newItemContent}
                        onChange={(e) => setNewItemContent(e.target.value)}
                    />
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-700/50">
                        <div className="flex gap-2">
                            <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
                                <Paperclip size={18} />
                            </button>
                        </div>
                        <button
                            onClick={handleSend}
                            disabled={isLoading || !newItemContent.trim()}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Post Update <Send size={14} />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Comments view
    return (
        <div className="space-y-6">
            {/* Input Area */}
            <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50 focus-within:border-indigo-500/50 focus-within:bg-slate-800/50 transition-all">
                <textarea
                    className="w-full bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 resize-none min-h-[80px] focus:outline-none"
                    placeholder="Share your thoughts on the project..."
                    value={newItemContent}
                    onChange={(e) => setNewItemContent(e.target.value)}
                />
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-700/50">
                    <div className="flex gap-2">
                        <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
                            <Paperclip size={18} />
                        </button>
                    </div>
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !newItemContent.trim()}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Post Comment <Send size={14} />
                    </button>
                </div>
            </div>

            {/* Comment List */}
            <div className="space-y-6">
                {items.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">No comments yet.</p>
                ) : (
                    items.map((comment) => (
                        <div key={comment.id} className="flex gap-4 group">
                            <AvatarImage item={comment} />
                            <div className="flex-1 space-y-2">
                                <div className="flex items-baseline justify-between">
                                    <h4 className="font-semibold text-slate-200 text-sm">{comment.authorName}</h4>
                                    <span className="text-xs text-slate-500">
                                        {comment.createdAt?.toDate ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                                    </span>
                                </div>
                                <div className="bg-slate-800/40 p-4 rounded-r-2xl rounded-bl-2xl text-slate-300 text-sm leading-relaxed border border-slate-700/30 group-hover:border-slate-600 transition-colors">
                                    {comment.content}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
