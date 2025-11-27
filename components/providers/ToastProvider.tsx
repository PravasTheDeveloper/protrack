'use client';

import React, { createContext, useState, useCallback, ReactNode } from 'react';
import Toast, { ToastType } from '@/components/ui/Toast';

interface ToastData {
    id: string;
    title?: string;
    description?: string;
    type?: ToastType;
    duration?: number;
}

export interface ToastContextType {
    toast: (props: Omit<ToastData, 'id'>) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<ToastData[]>([]);

    const toast = useCallback(({ title, description, type = 'info', duration = 3000 }: Omit<ToastData, 'id'>) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, title, description, type, duration }]);
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div
                aria-live="assertive"
                className="pointer-events-none fixed inset-0 flex flex-col items-end px-4 py-6 sm:items-end sm:p-6 z-[9999] gap-2 justify-end"
            >
                {toasts.map((t) => (
                    <Toast
                        key={t.id}
                        id={t.id}
                        title={t.title}
                        description={t.description}
                        type={t.type}
                        duration={t.duration}
                        onClose={removeToast}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
};
