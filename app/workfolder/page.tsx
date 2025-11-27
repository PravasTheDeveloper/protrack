'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import WorkfolderFormModal from '@/components/features/WorkfolderModal';
import { Plus, Folder, Calendar } from 'lucide-react';
import { Workfolder } from '@/hooks/useFirestoreSync';

export default function WorkfolderPage() {
    const { workfolders, isAuthReady } = useFirestore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedWorkfolder, setSelectedWorkfolder] = useState<Workfolder | null>(null);

    const handleEdit = (workfolder: Workfolder) => {
        setSelectedWorkfolder(workfolder);
        setIsModalOpen(true);
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setSelectedWorkfolder(null);
    };

    if (!isAuthReady) {
        return <div className="flex items-center justify-center h-full text-white">Loading...</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white">Workfolders</h2>
                    <p className="text-slate-400 font-medium">Organize your projects and tasks.</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="shadow-lg shadow-emerald-900/20">
                    <Plus className="mr-2 h-4 w-4" /> New Workfolder
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {workfolders.length > 0 ? (
                    workfolders.map(folder => (
                        <Card
                            key={folder.id}
                            className="group hover:border-[#28C76A]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#28C76A]/5 cursor-pointer bg-[#0f172a]/50 backdrop-blur-sm"
                            onClick={() => handleEdit(folder)}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="h-10 w-10 rounded-lg bg-slate-800/50 flex items-center justify-center group-hover:bg-[#28C76A]/10 transition-colors">
                                    <Folder className="h-5 w-5 text-slate-400 group-hover:text-[#28C76A] transition-colors" />
                                </div>
                            </div>

                            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-[#28C76A] transition-colors">
                                {folder.name}
                            </h3>

                            <p className="text-sm text-slate-400 mb-4 line-clamp-2 min-h-[40px]">
                                {folder.description || "No description provided."}
                            </p>

                            <div className="flex items-center text-xs text-slate-500 pt-4 border-t border-slate-800/50">
                                <Calendar className="h-3 w-3 mr-1.5" />
                                <span>Created {folder.createdAt?.toDate().toLocaleDateString() || 'Recently'}</span>
                            </div>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center border border-dashed border-slate-800 rounded-xl bg-slate-900/20">
                        <div className="h-12 w-12 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                            <Folder className="h-6 w-6 text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">No workfolders yet</h3>
                        <p className="text-slate-400 mb-4 max-w-sm">Create a workfolder to start organizing your projects and tasks effectively.</p>
                        <Button variant="outline" onClick={() => setIsModalOpen(true)}>
                            Create Workfolder
                        </Button>
                    </div>
                )}
            </div>

            <WorkfolderFormModal
                isOpen={isModalOpen}
                onClose={handleClose}
                workfolderToEdit={selectedWorkfolder}
            />
        </div>
    );
}
