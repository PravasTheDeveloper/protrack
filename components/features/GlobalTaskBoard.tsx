'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { collection, query, onSnapshot, doc, updateDoc, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db, appId } from '@/lib/firebase';
import { Loader2, CheckCircle2, Clock, AlertCircle, HelpCircle } from 'lucide-react';

interface Task {
    id: string;
    projectId: string;
    projectName?: string;
    title: string;
    description: string;
    category: string; // This maps to status/column
    assignedTo: string;
    priority: 'High' | 'Medium' | 'Low';
    estimatedHours: number;
    deadline: string;
    status?: string; // Sometimes used interchangeably with category
}

const COLUMNS = [
    { id: 'To Do', label: 'To Do', color: 'bg-slate-500' },
    { id: 'In Progress', label: 'In Progress', color: 'bg-blue-500' },
    { id: 'Under Review', label: 'Under Review', color: 'bg-purple-500' },
    { id: 'Completed', label: 'Completed', color: 'bg-emerald-500' }
];

export default function GlobalTaskBoard() {
    const { user, projects, userProfile } = useFirestore();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
    const [teamPhotos, setTeamPhotos] = useState<{ [key: string]: string }>({});

    // Fetch tasks from all projects
    useEffect(() => {
        if (!projects || projects.length === 0) {
            setIsLoading(false);
            return;
        }

        const unsubscribes: (() => void)[] = [];
        const allTasks: { [key: string]: Task[] } = {};

        projects.forEach(project => {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const tasksCollection = collection(db, `${projectsPath}/${project.id}/tasks`);

            const unsubscribe = onSnapshot(tasksCollection, (snapshot) => {
                const projectTasks = snapshot.docs.map(doc => ({
                    id: doc.id,
                    projectId: project.id,
                    projectName: project.name,
                    ...doc.data()
                } as Task));

                // Normalize status/category
                // Some tasks might use 'category' from the AI generator (Design, Frontend, etc.)
                // We need to map them to our Kanban columns if they don't match
                // For now, we'll assume 'status' is the source of truth for the Kanban column, 
                // and default to 'To Do' if missing.
                const normalizedTasks = projectTasks.map(t => ({
                    ...t,
                    status: t.status || 'To Do'
                }));

                allTasks[project.id] = normalizedTasks;

                // Flatten and update state
                const flatTasks = Object.values(allTasks).flat();
                setTasks(flatTasks);
                setIsLoading(false);
            });

            unsubscribes.push(unsubscribe);
        });

        return () => {
            unsubscribes.forEach(unsub => unsub());
        };
    }, [projects]);

    // Fetch team photos
    useEffect(() => {
        const fetchPhotos = async () => {
            if (!tasks.length) return;

            // Get unique assigned names
            const names = [...new Set(tasks.map(t => t.assignedTo))].filter(n => n !== 'Unassigned');
            const photos: { [key: string]: string } = {};

            // We need to find these users. This is a bit tricky since we only have names.
            // Ideally we should store userId in the task. 
            // For now, we'll try to look them up in the project teams if available, or just rely on what we have.
            // Since we don't have an easy name->photo map without querying users, 
            // we will try to best-effort match with the current project's team if possible.
            // A better approach for the future is to store userId and photoURL on the task itself.

            // For this implementation, we'll skip complex photo fetching to avoid N+1 queries 
            // and rely on the fact that we might not have photos for everyone across all projects 
            // unless we load all team members. 
            // However, to make it nice, let's try to fetch for the current user at least.
        };
        // fetchPhotos(); 
    }, [tasks]);

    const handleDragStart = (e: React.DragEvent, taskId: string) => {
        setDraggedTaskId(taskId);
        e.dataTransfer.effectAllowed = 'move';
        // Create a custom drag image if needed, or let browser handle it
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = async (e: React.DragEvent, newStatus: string) => {
        e.preventDefault();
        if (!draggedTaskId) return;

        const task = tasks.find(t => t.id === draggedTaskId);
        if (!task || task.status === newStatus) {
            setDraggedTaskId(null);
            return;
        }

        // Optimistic update
        const previousStatus = task.status;
        setTasks(prev => prev.map(t => t.id === draggedTaskId ? { ...t, status: newStatus } : t));
        setDraggedTaskId(null);

        try {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const taskRef = doc(db, `${projectsPath}/${task.projectId}/tasks/${task.id}`);

            await updateDoc(taskRef, {
                status: newStatus,
                updatedAt: serverTimestamp()
            });

            // If moving to Completed, post an update
            if (newStatus === 'Completed' && previousStatus !== 'Completed') {
                await postProjectUpdate(task);
            }

        } catch (error) {
            console.error("Error updating task:", error);
            // Revert optimistic update
            setTasks(prev => prev.map(t => t.id === draggedTaskId ? { ...t, status: previousStatus } : t));
            alert("Failed to update task status");
        }
    };

    const postProjectUpdate = async (task: Task) => {
        if (!user) return;

        try {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const updatesCollection = collection(db, `${projectsPath}/${task.projectId}/project_updates`);

            const displayPhotoURL = userProfile?.photoURL || user?.photoURL || '';
            const displayName = userProfile?.displayName || userProfile?.username || user?.displayName || user.email?.split('@')[0] || 'Unknown';

            await addDoc(updatesCollection, {
                content: `Completed task: ${task.title}`,
                authorId: user.uid,
                authorName: displayName,
                authorPhotoURL: displayPhotoURL,
                createdAt: serverTimestamp(),
                type: 'update',
                relatedTaskId: task.id
            });
        } catch (error) {
            console.error("Error posting project update:", error);
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'High': return 'bg-red-500/20 text-red-300 border-red-500/30';
            case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
            case 'Low': return 'bg-green-500/20 text-green-300 border-green-500/30';
            default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="h-full overflow-x-auto pb-4">
            <div className="flex gap-6 h-full min-w-[1000px]">
                {COLUMNS.map(column => (
                    <div
                        key={column.id}
                        className="flex-1 flex flex-col bg-slate-900/50 border border-slate-800 rounded-xl min-w-[280px]"
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, column.id)}
                    >
                        {/* Column Header */}
                        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 rounded-t-xl backdrop-blur-sm sticky top-0 z-10">
                            <div className="flex items-center gap-3">
                                <span className={`w-3 h-3 rounded-full ${column.color}`} />
                                <h3 className="font-semibold text-slate-200">{column.label}</h3>
                                <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                                    {tasks.filter(t => t.status === column.id).length}
                                </span>
                            </div>
                        </div>

                        {/* Tasks List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {tasks.filter(t => t.status === column.id).map(task => (
                                <div
                                    key={task.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, task.id)}
                                    className={`bg-slate-800 border border-slate-700 rounded-lg p-4 shadow-sm hover:border-indigo-500/50 transition-all cursor-move group ${draggedTaskId === task.id ? 'opacity-50' : 'opacity-100'
                                        }`}
                                >
                                    <div className="flex justify-between items-start gap-2 mb-2">
                                        <h4 className="font-medium text-slate-200 text-sm leading-tight">{task.title}</h4>
                                    </div>

                                    <p className="text-xs text-slate-400 line-clamp-2 mb-3">{task.description}</p>

                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-[10px] text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 truncate max-w-[120px]">
                                            {task.projectName}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                                                {task.priority}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {task.assignedTo && task.assignedTo !== 'Unassigned' && (
                                                <div className="flex items-center gap-1.5 bg-slate-900/50 px-1.5 py-0.5 rounded-full border border-slate-700">
                                                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[8px] text-white font-bold">
                                                        {task.assignedTo.charAt(0)}
                                                    </div>
                                                    <span className="text-[10px] text-slate-400 truncate max-w-[60px]">
                                                        {task.assignedTo}
                                                    </span>
                                                </div>
                                            )}
                                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                                <Clock size={10} />
                                                {task.deadline}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {tasks.filter(t => t.status === column.id).length === 0 && (
                                <div className="h-32 border-2 border-dashed border-slate-800 rounded-lg flex flex-col items-center justify-center text-slate-600 gap-2">
                                    <div className="p-2 rounded-full bg-slate-800/50">
                                        {column.id === 'Completed' ? <CheckCircle2 size={16} /> : <HelpCircle size={16} />}
                                    </div>
                                    <span className="text-xs">No tasks</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
