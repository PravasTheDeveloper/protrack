import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => (
    <div
        className={`bg-[#0f172a] rounded-xl border border-slate-800 shadow-sm ${className}`}
        onClick={onClick}
    >
        {children}
    </div>
);

export default Card;
