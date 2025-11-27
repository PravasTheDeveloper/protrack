import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { TeamMember, UserProfile } from '@/hooks/useFirestoreSync';
import { User, Shield } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface TeamMemberRowProps {
    member: TeamMember;
    currentUserUid?: string | null;
    onClick: () => void;
}

export default function TeamMemberRow({ member, currentUserUid, onClick }: TeamMemberRowProps) {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!member.userId || !db) {
                setLoading(false);
                return;
            }

            try {
                const userRef = doc(db, 'users', member.userId);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    setProfile(userSnap.data() as UserProfile);
                }
            } catch (error) {
                console.error("Error fetching member profile:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [member.userId]);

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    if (loading) {
        return (
            <tr className="border-b border-slate-800">
                <td className="px-6 py-4"><Skeleton className="h-10 w-10 rounded-full" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
            </tr>
        );
    }

    const displayName = profile?.displayName || profile?.username || member.email.split('@')[0];
    const jobRole = profile?.role || 'Member'; // Default to 'Member' if no job role set
    const photoURL = profile?.photoURL;

    return (
        <tr
            className="hover:bg-slate-800/30 transition-colors cursor-pointer group border-b border-slate-800 last:border-0"
            onClick={onClick}
        >
            <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                    {photoURL ? (
                        <img
                            src={photoURL}
                            alt={displayName}
                            className="h-10 w-10 rounded-full object-cover border border-slate-700"
                        />
                    ) : (
                        <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-slate-700 transition-colors border border-slate-700">
                            {getInitials(displayName)}
                        </div>
                    )}
                    <div className="flex flex-col">
                        <span className="text-slate-200 font-medium group-hover:text-[#28C76A] transition-colors">
                            {displayName}
                        </span>
                        <span className="text-xs text-slate-500">
                            {member.email}
                        </span>
                    </div>
                </div>
            </td>
            <td className="px-6 py-4">
                <span className="text-slate-300 text-sm">
                    {jobRole}
                </span>
            </td>
            <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                    {member.role === 'owner' && <Shield className="h-3 w-3 text-yellow-500" />}
                    <span className={`capitalize text-sm ${member.role === 'owner' ? 'text-yellow-500 font-medium' : 'text-slate-400'}`}>
                        {member.role}
                    </span>
                </div>
            </td>
            <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                    ${member.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                    {member.status}
                </span>
            </td>
            <td className="px-6 py-4 text-slate-400 text-sm">
                {new Date(member.joinedAt).toLocaleDateString()}
            </td>
        </tr>
    );
}
