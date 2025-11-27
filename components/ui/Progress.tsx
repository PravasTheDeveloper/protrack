import React from 'react';

interface ProgressProps {
    value: number;
    max?: number;
    className?: string;
}

const Progress: React.FC<ProgressProps> = ({ value, max = 100, className = '' }) => {
    const percentage = Math.max(0, Math.min(100, (value / max) * 100));

    return (
        <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-800 ${className}`}>
            <div
                className="h-full bg-[#28C76A] transition-all duration-500 ease-in-out"
                style={{ width: `${percentage}%` }}
            />
        </div>
    );
};

export default Progress;
