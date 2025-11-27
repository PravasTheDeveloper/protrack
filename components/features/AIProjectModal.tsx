import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Bot, Sparkles, Loader2, FileText, Code } from 'lucide-react';
import { Project } from '@/hooks/useFirestoreSync';

interface AIProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onGenerate: (data: Partial<Project>) => void;
}

const AIProjectModal: React.FC<AIProjectModalProps> = ({ isOpen, onClose, onGenerate }) => {
    const [reportText, setReportText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [jsonResult, setJsonResult] = useState<any | null>(null);

    const handleGenerate = async () => {
        if (!reportText.trim()) return;

        setIsGenerating(true);
        setError(null);
        setJsonResult(null);

        try {
            const response = await fetch('/api/ai/generate-project', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: reportText }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate project');
            }

            // Show JSON result for review instead of auto-proceeding
            setJsonResult(data);

            // Uncomment to auto-proceed
            // onGenerate({
            //     name: data.name,
            //     budget: data.budget,
            //     deadline: data.deadline,
            //     status: data.status,
            //     description: data.description,
            // });
            // onClose();
        } catch (err: any) {
            console.error("AI Generation Error:", err);
            setError(err.message || "Something went wrong. Please check your API key.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleProceed = () => {
        if (jsonResult) {
            onGenerate({
                name: jsonResult.name,
                clientName: jsonResult.clientName,
                budget: jsonResult.budget,
                startDate: jsonResult.startDate,
                deadline: jsonResult.deadline,
                status: jsonResult.status,
                description: jsonResult.description,
            });
            onClose();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="AI Project Creator"
            className="max-w-[80vw] w-[80vw] h-[80vh] flex flex-col"
        >
            <div className="flex flex-col h-full space-y-6 py-2 overflow-hidden">
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex gap-3 flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-6 w-6 text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-medium text-white">Project Intelligence</h3>
                        <p className="text-xs text-slate-400 mt-1">
                            Paste your project report or requirements in any language.
                            Our AI will detect the language, translate it, and extract the key details.
                        </p>
                    </div>
                </div>

                <div className="flex-1 flex gap-4 min-h-0">
                    <div className="flex-1 flex flex-col space-y-2">
                        <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                            <FileText className="h-4 w-4" /> Project Report / Requirements
                        </label>
                        <textarea
                            className="flex-1 w-full bg-[#020817] border border-slate-700 rounded-lg p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#28C76A] focus:border-transparent resize-none font-mono text-sm"
                            placeholder="Paste your text here... (e.g. 'Necesitamos un nuevo sitio web para nuestra empresa...')"
                            value={reportText}
                            onChange={(e) => setReportText(e.target.value)}
                        />
                    </div>

                    {jsonResult && (
                        <div className="flex-1 flex flex-col space-y-2 animate-in fade-in slide-in-from-right-4 duration-500">
                            <label className="text-sm font-medium text-emerald-400 flex items-center gap-2">
                                <Code className="h-4 w-4" /> AI Output (JSON)
                            </label>
                            <div className="flex-1 w-full bg-[#020817] border border-emerald-900/30 rounded-lg p-4 overflow-auto">
                                <pre className="text-xs text-emerald-300 font-mono whitespace-pre-wrap">
                                    {JSON.stringify(jsonResult, null, 2)}
                                </pre>
                            </div>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm flex-shrink-0">
                        {error}
                    </div>
                )}

                <div className="flex justify-end gap-3 flex-shrink-0 pt-2 border-t border-slate-800">
                    <Button variant="outline" onClick={onClose} disabled={isGenerating}>
                        Cancel
                    </Button>
                    {!jsonResult ? (
                        <Button
                            onClick={handleGenerate}
                            disabled={isGenerating || !reportText.trim()}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-4 w-4 mr-2" /> Generate JSON
                                </>
                            )}
                        </Button>
                    ) : (
                        <Button
                            onClick={handleProceed}
                            className="bg-[#28C76A] hover:bg-emerald-600 text-[#020817]"
                        >
                            Create Project from JSON
                        </Button>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default AIProjectModal;
