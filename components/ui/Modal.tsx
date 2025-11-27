import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    className?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, className }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className={cn("relative w-full max-w-lg gap-4 border border-slate-800 bg-[#0f172a] p-6 shadow-lg duration-200 sm:rounded-lg flex flex-col", className)}>
                <div className="flex flex-col space-y-1.5 text-center sm:text-left flex-shrink-0">
                    <h2 className="text-xl font-bold leading-none tracking-tight text-white">{title}</h2>
                </div>
                <div className="flex-1 min-h-0 py-4 overflow-y-auto">{children}</div>
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:pointer-events-none"
                >
                    <X className="h-4 w-4 text-slate-50" />
                    <span className="sr-only">Close</span>
                </button>
            </div>
        </div>
    );
};

export default Modal;
