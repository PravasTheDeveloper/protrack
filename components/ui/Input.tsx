import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    icon?: React.ElementType;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, icon: Icon, className = '', ...props }, ref) => (
    <div className="space-y-2">
        {label && <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-200">{label}</label>}
        <div className="relative">
            {Icon && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Icon className="h-4 w-4" />
                </div>
            )}
            <input
                ref={ref}
                className={`flex h-9 w-full rounded-md border border-slate-800 bg-[#020817] px-3 py-1 text-sm text-slate-50 shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50 ${Icon ? 'pl-9' : ''} ${className}`}
                {...props}
            />
        </div>
    </div>
));

Input.displayName = 'Input';

export default Input;
