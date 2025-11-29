'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, appId } from '@/lib/firebase';
import ProjectTeamManager from '@/components/features/ProjectTeamManager';
import ProjectFeed from '@/components/features/ProjectFeed';
import AITaskGenerator from '@/components/features/AITaskGenerator';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import {
    ArrowLeft,
    Calendar,
    DollarSign,
    User,
    Layout,
    Cpu,
    ShieldAlert,
    MessageSquare,
    Bell,
    Eye,
    Plus
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function ProjectWorkPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id as string;
    const { projects, isAuthReady } = useFirestore();

    // Hooks must be at the top level, before any conditional returns
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [progress, setProgress] = useState(0);
    const [totalTasks, setTotalTasks] = useState(0);
    const [completedTasks, setCompletedTasks] = useState(0);

    // Fetch tasks and calculate progress
    React.useEffect(() => {
        if (!id) return;

        const projectsPath = `/artifacts/${appId}/public/data/projects`;
        const tasksCollection = collection(db, `${projectsPath}/${id}/tasks`);

        const unsubscribe = onSnapshot(tasksCollection, (snapshot) => {
            const tasks = snapshot.docs.map(doc => doc.data());
            const total = tasks.length;
            const completed = tasks.filter(t => t.status === 'Completed').length;

            setTotalTasks(total);
            setCompletedTasks(completed);
            setProgress(total > 0 ? Math.round((completed / total) * 100) : 0);
        });

        return () => unsubscribe();
    }, [id]);

    if (!isAuthReady) {
        return <div className="flex items-center justify-center h-full text-white">Loading...</div>;
    }

    const project = projects?.find(p => p.id === id);

    if (!project) {
        return (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
                <h2 className="text-2xl font-bold text-white">Project not found</h2>
                <Button onClick={() => router.push('/projects')}>Back to Projects</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
            {/* Decorative Background Gradients */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen" />
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] mix-blend-screen" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto p-4 md:p-8 space-y-8">

                {/* Back Button */}
                <Button variant="ghost" size="sm" onClick={() => router.back()} className="text-slate-400 hover:text-white mb-4">
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                </Button>

                {/* Header Section */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-slate-800/60">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-1">
                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold tracking-wide uppercase">
                                {project.status}
                            </span>
                            <span className="text-slate-500 text-sm">ID: #{project.id.slice(0, 12)}</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                            {project.name}
                        </h1>
                        <div className="flex items-start gap-3 max-w-2xl">
                            <p className="text-slate-400 text-base leading-relaxed line-clamp-3 flex-1">
                                {project.description?.replace(/[#*\[\]()]/g, '').replace(/\n+/g, ' ') || "No description provided."}
                            </p>
                            <button
                                onClick={() => router.push(`/projects/${project.id}`)}
                                className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-400 transition-colors shrink-0"
                                title="View full project details"
                            >
                                <Eye className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-400">
                                <DollarSign size={24} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Budget</p>
                                <p className="text-xl font-bold text-white">{formatCurrency(project.budget)}</p>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
                                <Calendar size={24} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Deadline</p>
                                <p className="text-xl font-bold text-white">{project.deadline}</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column - Details & Comments */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Quick Stats Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800/60 p-5 rounded-2xl hover:border-indigo-500/30 transition-colors">
                                <div className="flex items-center gap-3 mb-3">
                                    <Layout className="text-purple-400" size={20} />
                                    <span className="text-slate-300 font-medium">Start Date</span>
                                </div>
                                <div className="font-semibold text-white">{project.startDate || "N/A"}</div>
                            </div>
                            <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800/60 p-5 rounded-2xl hover:border-indigo-500/30 transition-colors">
                                <div className="flex items-center gap-3 mb-3">
                                    <Cpu className="text-cyan-400" size={20} />
                                    <span className="text-slate-300 font-medium">Client</span>
                                </div>
                                <div className="font-semibold text-white">{project.clientName || "N/A"}</div>
                            </div>
                            <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800/60 p-5 rounded-2xl hover:border-indigo-500/30 transition-colors">
                                <div className="flex items-center gap-3 mb-3">
                                    <ShieldAlert className="text-rose-400" size={20} />
                                    <span className="text-slate-300 font-medium">Status</span>
                                </div>
                                <div className="font-semibold text-white">{project.status}</div>
                            </div>
                        </div>

                        {/* Team Members */}
                        <section className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-3xl p-6 md:p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <User size={20} className="text-indigo-400" /> Team Members
                                    <span className="bg-slate-800 text-slate-400 text-xs px-2 py-1 rounded-full">
                                        {project.team?.length || 0}
                                    </span>
                                </h3>
                            </div>
                            <ProjectTeamManager project={project} />
                        </section>

                        {/* Comments Section */}
                        <section className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-3xl p-6 md:p-8 flex-1">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <MessageSquare size={20} className="text-blue-400" /> Discussion
                                </h3>
                            </div>
                            <ProjectFeed projectId={project.id} type="comment" />
                        </section>
                    </div>

                    {/* Right Column - Updates & Progress */}
                    <div className="space-y-8">

                        {/* Progress Card */}
                        <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900/60 backdrop-blur-xl border border-indigo-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-[50px] rounded-full pointer-events-none" />

                            <h3 className="text-lg font-bold text-white mb-6 relative z-10">Overall Progress</h3>
                            <div className="relative z-10">
                                <div className="w-full">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-slate-400 text-sm font-medium">Completion</span>
                                        <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                                            {progress}%
                                        </span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-all duration-1000 ease-out"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-between text-xs text-slate-400 relative z-10">
                                <div className="text-center">
                                    <p className="text-slate-500 mb-1">Start Date</p>
                                    <p className="font-semibold text-slate-300">{project.startDate || "N/A"}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-slate-500 mb-1">Deadline</p>
                                    <p className="font-semibold text-indigo-300">{project.deadline}</p>
                                </div>
                            </div>
                        </div>

                        {/* Add Task Button */}
                        <button
                            onClick={() => setIsTaskModalOpen(true)}
                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-4 py-3 rounded-2xl font-semibold text-sm transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50"
                        >
                            <Plus size={18} />
                            Add Task
                        </button>

                        {/* Project Updates */}
                        <section className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-3xl p-6 md:p-8 h-fit">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <Bell size={20} className="text-cyan-400" /> Project Updates
                                </h3>
                            </div>
                            <ProjectFeed projectId={project.id} type="update" />
                        </section>
                    </div>
                </div>
            </div>

            {/* AI Task Generator Modal */}
            <AITaskGenerator
                project={project}
                isOpen={isTaskModalOpen}
                onClose={() => setIsTaskModalOpen(false)}
            />
        </div>
    );
}
