'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import ProjectCard from '@/components/features/ProjectCard';
import ProjectFormModal from '@/components/features/ProjectFormModal';
import AIProjectModal from '@/components/features/AIProjectModal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Plus, Search, Filter, Shield } from 'lucide-react';
import { Project } from '@/hooks/useFirestoreSync';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/Skeleton';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function ProjectsPage() {
    const { projects, expenses, isAuthReady, userProfile } = useFirestore();
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isAIModalOpen, setIsAIModalOpen] = useState(false);
    const [prefilledData, setPrefilledData] = useState<Partial<Project> | null>(null);
    const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const router = useRouter();

    const handleAIGenerate = (data: Partial<Project>) => {
        setPrefilledData(data);
        setIsProjectModalOpen(true);
    };

    const handleManualCreate = () => {
        setPrefilledData(null);
        setEditingProject(undefined);
        setIsProjectModalOpen(true);
    };

    const handleEditProject = (project: Project) => {
        setEditingProject(project);
        setPrefilledData(null);
        setIsProjectModalOpen(true);
    };

    const handleDeleteProject = async (id: string) => {
        if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            try {
                await deleteDoc(doc(db, 'projects', id));
            } catch (error) {
                console.error('Error deleting project:', error);
                alert('Failed to delete project');
            }
        }
    };

    // Loading State
    if (!isAuthReady || projects === null || !userProfile) {
        return (
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                    <Skeleton className="h-10 flex-1" />
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-10 w-20" />)}
                    </div>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
                </div>
            </div>
        );
    }

    // Access Control
    if (!userProfile.companymode) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[60vh] space-y-6">
                <div className="h-24 w-24 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700">
                    <Shield className="h-12 w-12 text-slate-400" />
                </div>
                <div className="text-center max-w-md px-4">
                    <h2 className="text-xl font-semibold text-white mb-2">Company Mode Required</h2>
                    <p className="text-slate-400">Projects can be accessed exclusively when Company Mode is activated.</p>
                </div>
            </div>
        );
    }

    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white">Projects</h2>
                    <p className="text-slate-400 font-medium">Manage and track all your projects.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleManualCreate}>
                        Manual Entry
                    </Button>
                    <Button onClick={() => setIsAIModalOpen(true)} className="shadow-lg shadow-emerald-900/20 bg-indigo-600 hover:bg-indigo-700 text-white border-none">
                        <Plus className="mr-2 h-4 w-4" /> New Project (AI)
                    </Button>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search projects..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                    {['All', 'In Progress', 'Completed', 'Delayed', 'On Hold'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === status
                                ? 'bg-[#28C76A] text-[#020817]'
                                : 'bg-slate-800 text-slate-400 hover:text-white'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.length > 0 ? (
                    filteredProjects.map(project => {
                        const spent = expenses.filter(e => e.projectId === project.id).reduce((a, b) => a + b.amount, 0);
                        return (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                spent={spent}
                                onViewDetails={(id) => router.push(`/projects/${id}`)}
                                onEdit={handleEditProject}
                                onDelete={handleDeleteProject}
                            />
                        );
                    })
                ) : (
                    <div className="col-span-full text-center py-12 text-slate-500">
                        No projects found matching your criteria.
                    </div>
                )}
            </div>

            <ProjectFormModal
                isOpen={isProjectModalOpen}
                onClose={() => setIsProjectModalOpen(false)}
                prefilledData={prefilledData}
                initialProject={editingProject}
            />

            <AIProjectModal
                isOpen={isAIModalOpen}
                onClose={() => setIsAIModalOpen(false)}
                onGenerate={handleAIGenerate}
            />
        </div>
    );
}
