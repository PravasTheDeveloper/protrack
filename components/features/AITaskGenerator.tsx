'use client';

import React, { useState, useEffect } from 'react';
import { Project } from '@/hooks/useFirestoreSync';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Loader2, Sparkles, Edit2, Trash2, Save, Plus, GripVertical, X } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, appId } from '@/lib/firebase';

interface Task {
    id: string; // Added ID for drag and drop tracking
    title: string;
    description: string;
    category: string;
    assignedTo: string;
    priority: 'High' | 'Medium' | 'Low';
    estimatedHours: number;
    deadline: string;
}

interface AITaskGeneratorProps {
    project: Project;
    isOpen: boolean;
    onClose: () => void;
}

const COLUMNS = ['Design', 'Frontend', 'Backend', 'Testing'];

export default function AITaskGenerator({ project, isOpen, onClose }: AITaskGeneratorProps) {
    const [isGenerating, setIsGenerating] = useState(false);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string>('');
    const [teamPhotos, setTeamPhotos] = useState<{ [key: string]: string }>({});
    const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

    useEffect(() => {
        const fetchTeamPhotos = async () => {
            if (!project.team) return;

            const photos: { [key: string]: string } = {};
            const { getDoc, doc } = await import('firebase/firestore');

            for (const member of project.team) {
                try {
                    // First check if photoURL is already in team data
                    if (member.photoURL) {
                        photos[member.name] = member.photoURL;
                        continue;
                    }

                    // If not, fetch from users collection
                    const userDoc = await getDoc(doc(db, 'users', member.userId));
                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        if (userData.photoURL) {
                            photos[member.name] = userData.photoURL;
                        }
                    }
                } catch (error) {
                    console.error(`Error fetching photo for ${member.name}:`, error);
                }
            }
            setTeamPhotos(photos);
        };

        fetchTeamPhotos();
    }, [project.team]);

    const generateTasks = async () => {
        setIsGenerating(true);
        setError('');
        try {
            const response = await fetch('/api/ai-tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ project })
            });

            if (!response.ok) {
                throw new Error('Failed to generate tasks');
            }

            const data = await response.json();
            // Add unique IDs to tasks for drag and drop
            const tasksWithIds = (data.tasks || []).map((t: any) => ({
                ...t,
                id: Math.random().toString(36).substr(2, 9)
            }));
            setTasks(tasksWithIds);
        } catch (err) {
            setError('Failed to generate tasks. Please try again.');
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        if (isOpen && tasks.length === 0) {
            generateTasks();
        }
    }, [isOpen]);

    const handleTaskEdit = (id: string, field: keyof Task, value: any) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, [field]: value } : t));
    };

    const handleDeleteTask = (id: string) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    const handleAddTask = (category: string) => {
        const newTask: Task = {
            id: Math.random().toString(36).substr(2, 9),
            title: 'New Task',
            description: 'Task description',
            category,
            assignedTo: 'Unassigned',
            priority: 'Medium',
            estimatedHours: 0,
            deadline: new Date().toISOString().split('T')[0]
        };
        setTasks([...tasks, newTask]);
        setEditingId(newTask.id);
    };

    const handleDragStart = (e: React.DragEvent, taskId: string) => {
        setDraggedTaskId(taskId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent, category: string) => {
        e.preventDefault();
        if (draggedTaskId) {
            setTasks(tasks.map(t =>
                t.id === draggedTaskId ? { ...t, category } : t
            ));
            setDraggedTaskId(null);
        }
    };

    const handleSaveTasks = async () => {
        setIsSaving(true);
        try {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const tasksCollection = collection(db, `${projectsPath}/${project.id}/tasks`);

            for (const task of tasks) {
                // Remove the temporary ID before saving
                const { id, ...taskData } = task;
                await addDoc(tasksCollection, {
                    ...taskData,
                    projectId: project.id,
                    status: 'To Do', // Initial status in the main project board
                    createdAt: serverTimestamp(),
                    createdBy: 'AI Generated'
                });
            }

            alert(`Successfully created ${tasks.length} tasks!`);
            onClose();
            setTasks([]);
        } catch (err) {
            console.error('Error saving tasks:', err);
            alert('Failed to save tasks. Please try again.');
        } finally {
            setIsSaving(false);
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

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="AI Task Generator" className="w-[90vw] h-[90vh] max-w-none">
            <div className="h-full flex flex-col">
                {isGenerating ? (
                    <div className="flex flex-col items-center justify-center flex-1">
                        <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mb-4" />
                        <p className="text-slate-300 text-lg font-medium">Generating tasks with Gemini 3 Preview...</p>
                        <p className="text-slate-500 text-sm mt-2">Designing your workflow</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center flex-1">
                        <p className="text-red-400 mb-4">{error}</p>
                        <Button onClick={generateTasks}>Try Again</Button>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-between items-center mb-4 px-1 shrink-0">
                            <div className="flex flex-col gap-2">
                                <p className="text-indigo-300 text-sm flex items-center gap-2">
                                    <Sparkles size={16} />
                                    Drag and drop tasks to organize. Edit details before saving.
                                </p>
                                {/* Team Members Display */}
                                {project.team && project.team.length > 0 && (
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Team:</span>
                                        <div className="flex -space-x-2">
                                            {project.team.map((member, idx) => (
                                                <div key={idx} className="relative group/member">
                                                    {(teamPhotos[member.name] || member.photoURL) ? (
                                                        <img
                                                            src={teamPhotos[member.name] || member.photoURL}
                                                            alt={member.name}
                                                            className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                                            <span className="text-[10px] text-white font-bold">
                                                                {member.name.charAt(0).toUpperCase()}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20 border border-slate-700">
                                                        {member.name} ({member.role})
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-3">
                                <Button variant="ghost" onClick={onClose}>Cancel</Button>
                                <button
                                    onClick={handleSaveTasks}
                                    disabled={isSaving || tasks.length === 0}
                                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-semibold transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            Save All Tasks
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
                            <div className="flex gap-4 h-full min-w-[1000px]">
                                {COLUMNS.map(column => (
                                    <div
                                        key={column}
                                        className="flex-1 flex flex-col bg-slate-900/50 border border-slate-800 rounded-xl min-w-[280px]"
                                        onDragOver={handleDragOver}
                                        onDrop={(e) => handleDrop(e, column)}
                                    >
                                        {/* Column Header */}
                                        <div className="p-3 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 rounded-t-xl backdrop-blur-sm sticky top-0 z-10">
                                            <div className="flex items-center gap-2">
                                                <span className={`w-2 h-2 rounded-full ${column === 'Design' ? 'bg-purple-500' :
                                                    column === 'Frontend' ? 'bg-blue-500' :
                                                        column === 'Backend' ? 'bg-emerald-500' : 'bg-orange-500'
                                                    }`} />
                                                <h3 className="font-semibold text-slate-200">{column}</h3>
                                                <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                                                    {tasks.filter(t => t.category === column).length}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => handleAddTask(column)}
                                                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>

                                        {/* Tasks List */}
                                        <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                                            {tasks.filter(t => t.category === column).map(task => (
                                                <div
                                                    key={task.id}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, task.id)}
                                                    className={`bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-sm hover:border-indigo-500/50 transition-all cursor-move group ${draggedTaskId === task.id ? 'opacity-50' : 'opacity-100'
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-start gap-2 mb-2">
                                                        {editingId === task.id ? (
                                                            <input
                                                                type="text"
                                                                value={task.title}
                                                                onChange={(e) => handleTaskEdit(task.id, 'title', e.target.value)}
                                                                className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                                autoFocus
                                                            />
                                                        ) : (
                                                            <h4 className="font-medium text-slate-200 text-sm leading-tight">{task.title}</h4>
                                                        )}
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => setEditingId(editingId === task.id ? null : task.id)}
                                                                className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-indigo-400"
                                                            >
                                                                <Edit2 size={12} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteTask(task.id)}
                                                                className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400"
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {editingId === task.id ? (
                                                        <textarea
                                                            value={task.description}
                                                            onChange={(e) => handleTaskEdit(task.id, 'description', e.target.value)}
                                                            className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[60px] mb-2"
                                                        />
                                                    ) : (
                                                        <p className="text-xs text-slate-400 line-clamp-2 mb-3">{task.description}</p>
                                                    )}

                                                    <div className="flex items-center justify-between gap-2 mb-2">
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                                                            {task.priority}
                                                        </span>
                                                        {editingId === task.id ? (
                                                            <input
                                                                type="number"
                                                                value={task.estimatedHours}
                                                                onChange={(e) => handleTaskEdit(task.id, 'estimatedHours', parseInt(e.target.value))}
                                                                className="w-12 bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-xs text-white text-center"
                                                            />
                                                        ) : (
                                                            <span className="text-[10px] text-slate-500">{task.estimatedHours}h</span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                                                        {editingId === task.id ? (
                                                            <select
                                                                value={task.assignedTo}
                                                                onChange={(e) => handleTaskEdit(task.id, 'assignedTo', e.target.value)}
                                                                className="w-24 bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                            >
                                                                <option value="Unassigned">Unassigned</option>
                                                                {project.team?.map((member) => (
                                                                    <option key={member.userId} value={member.name}>
                                                                        {member.name}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        ) : (
                                                            <div className="flex items-center gap-1.5">
                                                                {(() => {
                                                                    const photoURL = teamPhotos[task.assignedTo];
                                                                    return photoURL ? (
                                                                        <img
                                                                            src={photoURL}
                                                                            alt={task.assignedTo}
                                                                            className="w-4 h-4 rounded-full object-cover border border-slate-700"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-4 h-4 rounded-full bg-indigo-500/20 flex items-center justify-center text-[8px] text-indigo-300 font-bold border border-indigo-500/30">
                                                                            {task.assignedTo.charAt(0)}
                                                                        </div>
                                                                    );
                                                                })()}
                                                                <span className="text-[10px] text-slate-400 truncate max-w-[80px]" title={task.assignedTo}>
                                                                    {task.assignedTo}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {editingId === task.id ? (
                                                            <input
                                                                type="date"
                                                                value={task.deadline}
                                                                onChange={(e) => handleTaskEdit(task.id, 'deadline', e.target.value)}
                                                                className="w-24 bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-xs text-white"
                                                            />
                                                        ) : (
                                                            <span className="text-[10px] text-slate-500">{task.deadline}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                            {tasks.filter(t => t.category === column).length === 0 && (
                                                <div className="h-24 border-2 border-dashed border-slate-800 rounded-lg flex items-center justify-center text-slate-600 text-xs">
                                                    Drop tasks here
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}
