import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { Project } from '@/hooks/useFirestoreSync';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { appId } from '@/lib/firebase';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Eye, Edit2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Mermaid from '../ui/Mermaid';

interface ProjectFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialProject?: Project | null;
    prefilledData?: Partial<Project> | null;
}

const ProjectFormModal: React.FC<ProjectFormModalProps> = ({ isOpen, onClose, initialProject, prefilledData }) => {
    const { db, userId } = useFirestore();
    const isEditing = !!initialProject;

    const [name, setName] = useState('');
    const [clientName, setClientName] = useState('');
    const [budget, setBudget] = useState('');
    const [startDate, setStartDate] = useState('');
    const [deadline, setDeadline] = useState('');
    const [status, setStatus] = useState('In Progress');
    const [description, setDescription] = useState('');
    const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

    // Helper to fix missing mermaid code blocks
    const fixMermaidCode = (text: string) => {
        if (!text) return '';
        // Look for raw mermaid code that isn't already in a code block
        // This is a simple heuristic: if we see "mermaid graph" or "mermaid sequenceDiagram" at the start of a line
        // and it's not preceded by ```
        let fixed = text;

        // Fix graph diagrams
        fixed = fixed.replace(
            /(?<!```\w*\n)(mermaid\s+graph\s+TD[\s\S]*?)(?=\n\n|\n#|$)/g,
            "```mermaid\n$1\n```"
        );

        // Fix sequence diagrams
        fixed = fixed.replace(
            /(?<!```\w*\n)(mermaid\s+sequenceDiagram[\s\S]*?)(?=\n\n|\n#|$)/g,
            "```mermaid\n$1\n```"
        );

        // Also handle the case where "mermaid" is just a word before the graph definition
        fixed = fixed.replace(
            /(?<!```\w*\n)(graph\s+TD[\s\S]*?)(?=\n\n|\n#|$)/g,
            "```mermaid\n$1\n```"
        );

        return fixed;
    };

    useEffect(() => {
        if (initialProject) {
            setName(initialProject.name);
            setClientName(initialProject.clientName || '');
            setBudget(initialProject.budget.toString());
            setStartDate(initialProject.startDate || '');
            setDeadline(initialProject.deadline);
            setStatus(initialProject.status);
            const desc = initialProject.description || '';
            setDescription(fixMermaidCode(desc));
            if (desc) setViewMode('preview');
        } else if (prefilledData) {
            setName(prefilledData.name || '');
            setClientName(prefilledData.clientName || '');
            setBudget(prefilledData.budget?.toString() || '');
            setStartDate(prefilledData.startDate || new Date().toISOString().split('T')[0]);
            setDeadline(prefilledData.deadline || new Date().toISOString().split('T')[0]);
            setStatus(prefilledData.status || 'In Progress');
            const desc = prefilledData.description || '';
            setDescription(fixMermaidCode(desc));
            if (desc) setViewMode('preview');
        } else {
            setName('');
            setClientName('');
            setBudget('');
            setStartDate(new Date().toISOString().split('T')[0]);
            setDeadline(new Date().toISOString().split('T')[0]);
            setStatus('In Progress');
            setDescription('');
            setViewMode('edit');
        }
    }, [initialProject, prefilledData, isOpen]);

    const handleSubmit = async () => {
        if (!name || !budget || !db || !userId) return;

        const projectData = {
            name,
            clientName,
            budget: parseFloat(budget),
            startDate,
            deadline,
            status,
            description,
            userId,
            updatedAt: serverTimestamp()
        };

        try {
            if (isEditing && initialProject) {
                await updateDoc(doc(db, `/artifacts/${appId}/public/data/projects`, initialProject.id), projectData);
            } else {
                await addDoc(collection(db, `/artifacts/${appId}/public/data/projects`), {
                    ...projectData,
                    createdAt: serverTimestamp()
                });
            }
            onClose();
        } catch (e) {
            console.error("Error saving project:", e);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditing ? 'Edit Project' : 'New Project'}
            className="max-w-[80vw] w-[80vw] h-[80vh] flex flex-col"
        >
            <div className="flex flex-col h-full overflow-hidden">
                <div className="grid gap-5 py-4 overflow-y-auto flex-1 pr-2">
                    <Input
                        label="Project Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter project name"
                    />

                    <Input
                        label="Client Name"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Enter client name"
                    />

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-300">Documentation</label>
                            <div className="flex items-center gap-1 bg-slate-800/50 p-1 rounded-lg border border-slate-700">
                                <button
                                    onClick={() => setViewMode('edit')}
                                    className={cn(
                                        "p-1.5 rounded-md transition-all",
                                        viewMode === 'edit'
                                            ? "bg-slate-700 text-white shadow-sm"
                                            : "text-slate-400 hover:text-slate-200"
                                    )}
                                    title="Edit"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode('preview')}
                                    className={cn(
                                        "p-1.5 rounded-md transition-all",
                                        viewMode === 'preview'
                                            ? "bg-slate-700 text-white shadow-sm"
                                            : "text-slate-400 hover:text-slate-200"
                                    )}
                                    title="Preview"
                                >
                                    <Eye className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="h-80 relative">
                            {viewMode === 'edit' ? (
                                <textarea
                                    className="w-full h-full bg-[#020817] border border-slate-700 rounded-lg p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28C76A] focus:border-transparent resize-none font-mono text-sm"
                                    placeholder="Project documentation..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            ) : (
                                <div className="w-full h-full bg-[#020817] border border-slate-700 rounded-lg p-4 overflow-y-auto prose prose-invert prose-sm max-w-none">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            code({ node, inline, className, children, ...props }: any) {
                                                const match = /language-(\w+)/.exec(className || '');
                                                const isMermaid = match && match[1] === 'mermaid';

                                                if (!inline && isMermaid) {
                                                    return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                                                }

                                                return (
                                                    <code className={className} {...props}>
                                                        {children}
                                                    </code>
                                                );
                                            }
                                        }}
                                    >
                                        {description || '*No documentation provided.*'}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    </div>

                    <Input
                        label="Budget ($)"
                        type="number"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder="0.00"
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Start Date"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                        <Input
                            label="End Date (Deadline)"
                            type="date"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                        />
                    </div>
                    <Select
                        label="Status"
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        options={[
                            { value: 'In Progress', label: 'In Progress' },
                            { value: 'Completed', label: 'Completed' },
                            { value: 'Delayed', label: 'Delayed' },
                            { value: 'On Hold', label: 'On Hold' },
                        ]}
                    />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800 flex-shrink-0">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit}>{isEditing ? 'Save Changes' : 'Create Project'}</Button>
                </div>
            </div>
        </Modal>
    );
};

export default ProjectFormModal;
