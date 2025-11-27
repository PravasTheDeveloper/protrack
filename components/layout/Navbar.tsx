'use client';

import React from 'react';
import { Menu, Layers } from 'lucide-react';
import Button from '../ui/Button';

interface MobileHeaderProps {
    onMenuClick: () => void;
}

const Logo = () => (
    <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#28C76A] to-[#10b981] shadow-md shadow-emerald-900/20">
            <Layers className="h-5 w-5 text-[#020817]" />
        </div>
        <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white leading-none">
                Proj<span className="text-[#28C76A]">Track</span>
            </span>
        </div>
    </div>
);

const MobileHeader: React.FC<MobileHeaderProps> = ({ onMenuClick }) => {
    return (
        <div className="flex h-16 items-center border-b border-slate-800 bg-[#020817] px-4 lg:hidden justify-between sticky top-0 z-40">
            <div className="flex items-center">
                <Button variant="ghost" className="mr-2 h-9 w-9 p-0" onClick={onMenuClick}>
                    <Menu className="h-5 w-5" />
                </Button>
                <Logo />
            </div>
        </div>
    );
};

export default MobileHeader;
