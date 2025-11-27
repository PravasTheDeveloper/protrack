import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline';
    className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
    const variants = {
        default: "bg-slate-800 text-slate-50 hover:bg-slate-800/80",
        success: "bg-[#28C76A]/20 text-[#28C76A] border-transparent",
        warning: "bg-yellow-500/20 text-yellow-400 border-transparent",
        destructive: "bg-red-900/20 text-red-400 border-transparent",
        outline: "border border-slate-800 text-slate-50",
    };

    return (
        <div className={`inline-flex items-center rounded-md border border-slate-800 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 ${variants[variant]} ${className}`}>
            {children}
        </div>
    );
};

export default Badge;
