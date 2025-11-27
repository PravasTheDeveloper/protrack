import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'secondary' | 'ghost' | 'destructive' | 'outline';
    size?: 'default' | 'sm' | 'icon';
}

const Button: React.FC<ButtonProps> = ({ children, onClick, variant = 'default', size = 'default', className = '', disabled = false, ...props }) => {
    const variants = {
        default: "bg-[#28C76A] text-slate-950 hover:bg-[#28C76A]/90 shadow-sm font-bold",
        secondary: "bg-slate-800 text-slate-50 hover:bg-slate-800/80",
        ghost: "hover:bg-slate-800 text-slate-50",
        destructive: "bg-red-900 text-red-50 hover:bg-red-900/90",
        outline: "border border-slate-800 bg-transparent hover:bg-slate-800 text-slate-50"
    };

    const sizes = {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        icon: "h-9 w-9",
    };

    return (
        <button
            className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-400 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
            onClick={onClick}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
