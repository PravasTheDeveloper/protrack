'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FolderKanban, DollarSign, Layers, LogOut, Folder, Users, ListTodo } from 'lucide-react';
import { useFirestore } from '@/components/providers/FirestoreProvider';

interface SidebarProps {
    className?: string;
    onNavigate?: () => void;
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

const Sidebar: React.FC<SidebarProps> = ({ className = '', onNavigate }) => {
    const pathname = usePathname();
    const { user, userProfile, logout } = useFirestore();

    const navItems = [
        { href: '/', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/projects', label: 'Projects', icon: FolderKanban },
        { href: '/workfolder', label: 'Workfolder', icon: Folder },
        { href: '/tasks', label: 'Tasks', icon: ListTodo },
        { href: '/financials', label: 'Financials', icon: DollarSign },
        { href: '/team', label: 'Team', icon: Users },
    ];

    const isActive = (href: string) => {
        if (href === '/') {
            return pathname === '/' ? true : false;
        }
        return pathname.startsWith(href);
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const [imageError, setImageError] = React.useState(false);

    // Determine display data, preferring userProfile (Firestore) over user (Auth)
    const displayPhotoURL = userProfile?.photoURL || user?.photoURL;
    const displayName = userProfile?.displayName || userProfile?.username || user?.displayName || 'User';
    const displayEmail = user?.email || '';

    // Reset error state when photo changes
    React.useEffect(() => {
        setImageError(false);
    }, [displayPhotoURL]);

    return (
        <div className={`flex h-full flex-col border-r border-slate-800 bg-[#020817] ${className}`}>
            <div className="flex h-16 items-center px-6 border-b border-slate-800/50">
                <Logo />
            </div>
            <div className="flex-1 overflow-auto py-6">
                <nav className="grid items-start px-4 text-sm font-medium space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className={`group flex w-full items-center rounded-md px-3 py-3 transition-all ${isActive(item.href)
                                ? "bg-[#28C76A] text-[#020817] shadow-sm font-semibold"
                                : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`}
                        >
                            <item.icon className={`mr-3 h-5 w-5 ${isActive(item.href) ? "text-[#020817]" : "text-slate-400 group-hover:text-white"}`} />
                            <span className="text-base lg:text-sm">{item.label}</span>
                        </Link>
                    ))}
                </nav>
            </div>
            <div className="border-t border-slate-800 p-4">
                <div className="flex flex-col gap-3">
                    {user && (
                        <Link href={`/profile/${user.uid}`} className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#0f172a] p-3 hover:bg-slate-800 transition-colors group">
                            {displayPhotoURL && !imageError ? (
                                <img
                                    src={displayPhotoURL}
                                    alt={displayName}
                                    className="h-9 w-9 rounded-full object-cover border border-slate-700"
                                    referrerPolicy="no-referrer"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#28C76A] to-emerald-600 flex items-center justify-center text-[#020817] shadow-inner shrink-0">
                                    <span className="font-bold text-sm">
                                        {getInitials(displayName)}
                                    </span>
                                </div>
                            )}
                            <div className="flex flex-col min-w-0 text-left">
                                <span className="text-sm font-semibold text-white truncate group-hover:text-[#28C76A] transition-colors">
                                    {displayName}
                                </span>
                                <span className="text-[10px] text-slate-400 truncate font-medium" title={displayEmail}>
                                    {displayEmail}
                                </span>
                            </div>
                        </Link>
                    )}
                    <button
                        onClick={() => logout()}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors w-full"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Log Out</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
