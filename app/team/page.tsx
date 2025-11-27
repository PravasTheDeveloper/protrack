'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Users, Plus, UserPlus, Shield, User, Mail, Check, X, Loader2 } from 'lucide-react';
import CreateTeamModal from '@/components/features/CreateTeamModal';
import AddMemberModal from '@/components/features/AddMemberModal';
import ViewProfileModal from '@/components/features/ViewProfileModal';
import TeamMemberRow from '@/components/features/TeamMemberRow';
import { Team, Invitation, UserProfile } from '@/hooks/useFirestoreSync';
import { doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';
import { appId } from '@/lib/firebase';

import { Skeleton } from '@/components/ui/Skeleton';

export default function TeamPage() {
    const { teams, user, userProfile, invitations, db } = useFirestore();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
    const [isViewProfileModalOpen, setIsViewProfileModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
    const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
    const [processingInvite, setProcessingInvite] = useState<string | null>(null);

    const handleAddMember = (team: Team) => {
        setSelectedTeam(team);
        setIsAddMemberModalOpen(true);
    };

    const handleViewProfile = async (userId?: string) => {
        if (!userId || !db) return;

        // If viewing self, use local profile
        if (userId === user?.uid && userProfile) {
            setSelectedProfile(userProfile);
            setIsViewProfileModalOpen(true);
            return;
        }

        // Fetch other user's profile
        try {
            const userRef = doc(db, 'users', userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                setSelectedProfile(userSnap.data() as UserProfile);
                setIsViewProfileModalOpen(true);
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
        }
    };

    const handleInvitation = async (invitation: Invitation, status: 'accepted' | 'declined') => {
        if (!db || !user) return;
        setProcessingInvite(invitation.id);

        try {
            const inviteRef = doc(db, `/artifacts/${appId}/public/data/invitations`, invitation.id);

            // 1. Update invitation status
            await updateDoc(inviteRef, { status });

            // 2. If accepted, add to team
            if (status === 'accepted') {
                const teamRef = doc(db, `/artifacts/${appId}/public/data/teams`, invitation.teamId);

                const newMember = {
                    userId: user.uid,
                    email: user.email,
                    role: 'member',
                    status: 'active',
                    joinedAt: new Date().toISOString(),
                };

                await updateDoc(teamRef, {
                    members: arrayUnion(newMember),
                    memberIds: arrayUnion(user.uid)
                });
            }
        } catch (error) {
            console.error("Error processing invitation:", error);
            alert("Failed to process invitation.");
        } finally {
            setProcessingInvite(null);
        }
    };

    // Loading State
    if (teams === null || invitations === null || !userProfile) {
        return (
            <div className="space-y-8 max-w-6xl mx-auto pb-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </div>

                <div className="space-y-4">
                    <Skeleton className="h-6 w-32" />
                    <div className="grid grid-cols-1 gap-6">
                        {[1, 2].map((i) => (
                            <div key={i} className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-2">
                                        <Skeleton className="h-6 w-40" />
                                        <Skeleton className="h-4 w-24" />
                                    </div>
                                    <Skeleton className="h-9 w-28" />
                                </div>
                                <div className="space-y-2">
                                    {[1, 2, 3].map((j) => (
                                        <div key={j} className="flex items-center justify-between py-2">
                                            <div className="flex items-center gap-3">
                                                <Skeleton className="h-8 w-8 rounded-full" />
                                                <Skeleton className="h-4 w-32" />
                                            </div>
                                            <Skeleton className="h-4 w-16" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const hasAccess = userProfile?.companymode || (invitations && invitations.length > 0) || (teams && teams.length > 0);

    if (!hasAccess) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[60vh] space-y-6">
                <div className="h-24 w-24 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700">
                    <Shield className="h-12 w-12 text-slate-400" />
                </div>
                <div className="text-center max-w-md px-4">
                    <h2 className="text-xl font-semibold text-white mb-2">Company Mode Required</h2>
                    <p className="text-slate-400">These features can be accessed exclusively when Company Mode is activated.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Team Management</h1>
                    <p className="text-slate-400 mt-1">Manage your teams, invitations, and members.</p>
                </div>
                {userProfile?.companymode && (
                    <Button onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="h-5 w-5 mr-2" /> Create Team
                    </Button>
                )}
            </div>

            {/* Invitations Section */}
            {invitations && invitations.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Mail className="h-5 w-5 text-[#28C76A]" /> Pending Invitations
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {invitations.map((invite) => (
                            <Card key={invite.id} className="p-4 bg-[#0f172a] border-[#1e293b] flex flex-col gap-4">
                                <div>
                                    <p className="text-slate-300 text-sm">
                                        <span className="font-semibold text-white">{invite.inviterName}</span> invited you to join
                                    </p>
                                    <h3 className="text-lg font-bold text-[#28C76A] mt-1">{invite.teamName}</h3>
                                    <p className="text-xs text-slate-500 mt-2">
                                        {new Date(invite.createdAt?.toDate ? invite.createdAt.toDate() : invite.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex gap-2 mt-auto">
                                    <Button
                                        size="sm"
                                        className="flex-1 bg-[#28C76A] hover:bg-emerald-600 text-[#020817]"
                                        onClick={() => handleInvitation(invite, 'accepted')}
                                        disabled={processingInvite === invite.id}
                                    >
                                        {processingInvite === invite.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Check className="h-4 w-4 mr-1" /> Accept</>}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/10"
                                        onClick={() => handleInvitation(invite, 'declined')}
                                        disabled={processingInvite === invite.id}
                                    >
                                        <X className="h-4 w-4 mr-1" /> Decline
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Teams List */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#28C76A]" /> Your Teams
                </h2>

                {(!teams || teams.length === 0) ? (
                    <Card className="p-8 bg-[#0f172a] border-[#1e293b] text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                            <div className="h-16 w-16 rounded-full bg-slate-800/50 flex items-center justify-center">
                                <Users className="h-8 w-8 text-slate-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-medium text-white">No Teams Yet</h3>
                                <p className="text-slate-400 text-sm mt-1">Create a team or wait for an invitation to get started.</p>
                            </div>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {teams.map((team) => (
                            <Card key={team.id} className="bg-[#0f172a] border-[#1e293b] overflow-hidden">
                                <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                            {team.name}
                                        </h2>
                                        <p className="text-sm text-slate-400 mt-1">
                                            {team.members.length} Members • Created {team.createdAt?.toDate ? team.createdAt.toDate().toLocaleDateString() : 'Unknown'}
                                        </p>
                                    </div>
                                    {userProfile?.companymode && (
                                        <Button variant="outline" size="sm" onClick={() => handleAddMember(team)}>
                                            <UserPlus className="h-4 w-4 mr-2" /> Invite Member
                                        </Button>
                                    )}
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-900/50 text-slate-400 font-medium border-b border-slate-800">
                                            <tr>
                                                <th className="px-6 py-3">Member</th>
                                                <th className="px-6 py-3">Role</th>
                                                <th className="px-6 py-3">Access</th>
                                                <th className="px-6 py-3">Status</th>
                                                <th className="px-6 py-3">Joined</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {team.members.map((member, index) => (
                                                <TeamMemberRow
                                                    key={index}
                                                    member={member}
                                                    currentUserUid={user?.uid}
                                                    onClick={() => handleViewProfile(member.userId)}
                                                />
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <CreateTeamModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />

            {selectedTeam && (
                <AddMemberModal
                    isOpen={isAddMemberModalOpen}
                    onClose={() => setIsAddMemberModalOpen(false)}
                    team={selectedTeam}
                />
            )}

            <ViewProfileModal
                isOpen={isViewProfileModalOpen}
                onClose={() => setIsViewProfileModalOpen(false)}
                profile={selectedProfile}
            />
        </div>
    );
}
