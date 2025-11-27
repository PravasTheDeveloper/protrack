'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import ExpenseTable from '@/components/features/ExpenseTable';
import ExpenseFormModal from '@/components/features/ExpenseFormModal';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { ChevronRight, DollarSign, Edit2, Layers, PieChart, Plus, Save, Trash2, X, FileText, Download } from 'lucide-react';
import { marked } from 'marked';
import { markdownToLatex } from '@/lib/markdownToLatex';
import { formatCurrency } from '@/lib/utils';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { appId } from '@/lib/firebase';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Mermaid from '@/components/ui/Mermaid';
import ProjectFormModal from '@/components/features/ProjectFormModal';
import RichTextEditor from '@/components/ui/RichTextEditor';

export default function ProjectDetails() {
    const { id } = useParams();
    const router = useRouter();
    const { projects, expenses, db, isAuthReady } = useFirestore();
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isEditingDocs, setIsEditingDocs] = useState(false);
    const [docContent, setDocContent] = useState('');

    const project = useMemo(() => projects?.find(p => p.id === id), [projects, id]);
    const projectExpenses = useMemo(() => expenses.filter(e => e.projectId === id), [expenses, id]);

    // Initialize doc content when project loads
    useEffect(() => {
        if (project?.description) {
            setDocContent(project.description);
        }
    }, [project]);

    const totalSpent = projectExpenses.reduce((acc, expense) => acc + expense.amount, 0);
    const remaining = project ? project.budget - totalSpent : 0;

    const handleSaveDocs = async () => {
        if (!project || !db) return;
        try {
            await updateDoc(doc(db, `/artifacts/${appId}/public/data/projects`, project.id), {
                description: docContent
            });
            setIsEditingDocs(false);
        } catch (error) {
            console.error("Error saving documentation:", error);
            alert("Failed to save changes");
        }
    };

    const handleCancelEdit = () => {
        if (project?.description) {
            setDocContent(project.description);
        }
        setIsEditingDocs(false);
    };

    const handleDeleteProject = async () => {
        if (!project || !db) return;
        if (confirm('Are you sure you want to delete this project and all its expenses?')) {
            try {
                // Delete all expenses for this project
                const expenseDeletionPromises = projectExpenses.map(expense =>
                    deleteDoc(doc(db, `/artifacts/${appId}/public/data/expenses`, expense.id))
                );
                await Promise.all(expenseDeletionPromises);

                // Delete the project
                await deleteDoc(doc(db, `/artifacts/${appId}/public/data/projects`, project.id));

                router.push('/');
            } catch (error) {
                console.error("Error deleting project:", error);
            }
        }
    };

    const handleDeleteExpense = async (expenseId: string) => {
        if (!db) return;
        if (confirm('Are you sure you want to delete this expense?')) {
            try {
                await deleteDoc(doc(db, `/artifacts/${appId}/public/data/expenses`, expenseId));
            } catch (error) {
                console.error("Error deleting expense:", error);
            }
        }
    };

    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

    const handleDownloadPDF = async () => {
        if (typeof window === 'undefined' || !project) return;

        try {
            setIsDownloadingPdf(true);
            const htmlContent = await marked.parse(docContent);

            // Create a container for the PDF content
            const container = document.createElement('div');
            container.style.position = 'absolute';
            container.style.left = '-9999px';
            container.style.top = '0';
            container.style.width = '210mm'; // A4 width
            document.body.appendChild(container);

            const element = document.createElement('div');
            element.innerHTML = htmlContent;
            element.className = 'prose max-w-none p-[20mm] bg-white'; // Removed prose-slate to avoid lab() colors

            // Inject styles to force Hex colors and avoid lab() which html2canvas doesn't support
            const style = document.createElement('style');
            style.innerHTML = `
                .prose {
                    color: #334155 !important;
                    --tw-prose-body: #334155 !important;
                    --tw-prose-headings: #0f172a !important;
                    --tw-prose-lead: #475569 !important;
                    --tw-prose-links: #2563eb !important;
                    --tw-prose-bold: #0f172a !important;
                    --tw-prose-counters: #64748b !important;
                    --tw-prose-bullets: #d1d5db !important;
                    --tw-prose-hr: #e2e8f0 !important;
                    --tw-prose-quotes: #0f172a !important;
                    --tw-prose-quote-borders: #e2e8f0 !important;
                    --tw-prose-captions: #64748b !important;
                    --tw-prose-code: #0f172a !important;
                    --tw-prose-pre-code: #e2e8f0 !important;
                    --tw-prose-pre-bg: #1e293b !important;
                    --tw-prose-th-borders: #e2e8f0 !important;
                    --tw-prose-td-borders: #e2e8f0 !important;
                }
            `;
            element.appendChild(style);
            container.appendChild(element);

            const opt = {
                margin: 0, // We handle margins in CSS
                filename: `${project.name.replace(/\s+/g, '_')}_Documentation.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
            };

            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            await html2pdf().set(opt).from(element).save();

            // Cleanup
            document.body.removeChild(container);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Failed to generate PDF. Please check the console for details.");
        } finally {
            setIsDownloadingPdf(false);
        }
    };

    const handleDownloadLatex = () => {
        if (!project) return;
        const latex = markdownToLatex(docContent);
        const blob = new Blob([latex], { type: 'application/x-latex' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name.replace(/\s+/g, '_')}_Documentation.tex`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (!isAuthReady || projects === null) return <div className="text-white">Loading...</div>;
    if (!project) return <div className="text-white">Project not found</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-300 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Button variant="ghost" size="sm" onClick={() => router.push('/')} className="-ml-3 text-slate-400 hover:text-white">
                            <ChevronRight className="h-4 w-4 rotate-180 mr-1" /> Back to Dashboard
                        </Button>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-white">{project.name}</h2>
                    <div className="flex items-center gap-4 text-slate-400">
                        <span>{project.clientName}</span>
                        <span>•</span>
                        <span>{project.status}</span>
                    </div>
                </div>
                <div className="flex gap-3">
                    {isEditingDocs ? (
                        <>
                            <Button variant="outline" onClick={handleCancelEdit} className="border-red-500/50 text-red-400 hover:bg-red-500/10">
                                <X className="mr-2 h-4 w-4" /> Cancel
                            </Button>
                            <Button onClick={handleSaveDocs} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                                <Save className="mr-2 h-4 w-4" /> Save Changes
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" onClick={handleDownloadPDF} disabled={isDownloadingPdf}>
                                {isDownloadingPdf ? (
                                    <span className="animate-pulse">Generating...</span>
                                ) : (
                                    <>
                                        <FileText className="mr-2 h-4 w-4" /> PDF
                                    </>
                                )}
                            </Button>
                            <Button variant="outline" onClick={handleDownloadLatex}>
                                <Download className="mr-2 h-4 w-4" /> LaTeX
                            </Button>
                            <Button variant="outline" onClick={() => setIsEditingDocs(true)}>
                                <Edit2 className="mr-2 h-4 w-4" /> Edit Docs
                            </Button>
                            <Button variant="outline" onClick={() => setIsExpenseModalOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" /> Log Expense
                            </Button>
                            <Button variant="destructive" size="icon" onClick={handleDeleteProject}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* A4 Paper Documentation Editor */}
            <div className="flex justify-center py-8 bg-slate-900/50 rounded-xl border border-slate-800">
                <div className="w-full">
                    <RichTextEditor
                        content={docContent}
                        onChange={setDocContent}
                        editable={isEditingDocs}
                    />
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <DollarSign className="h-24 w-24 text-white" />
                    </div>
                    <div className="text-sm font-semibold text-slate-400">Total Budget</div>
                    <div className="text-3xl font-bold text-white mt-2">{formatCurrency(project.budget)}</div>
                </Card>
                <Card className="p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <PieChart className="h-24 w-24 text-[#28C76A]" />
                    </div>
                    <div className="text-sm font-semibold text-slate-400">Total Spent</div>
                    <div className="text-3xl font-bold text-[#28C76A] mt-2">{formatCurrency(totalSpent)}</div>
                </Card>
                <Card className="p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <Layers className="h-24 w-24 text-blue-400" />
                    </div>
                    <div className="text-sm font-semibold text-slate-400">Remaining</div>
                    <div className={`text-3xl font-bold mt-2 ${remaining < 0 ? "text-red-500" : "text-blue-400"}`}>
                        {formatCurrency(remaining)}
                    </div>
                </Card>
            </div>

            <ExpenseTable
                expenses={projectExpenses}
                onDeleteExpense={handleDeleteExpense}
            />

            <ExpenseFormModal
                isOpen={isExpenseModalOpen}
                onClose={() => setIsExpenseModalOpen(false)}
                projectId={project.id}
            />

            <ProjectFormModal
                isOpen={isProjectModalOpen}
                onClose={() => setIsProjectModalOpen(false)}
                initialProject={project}
            />
        </div>
    );
}
