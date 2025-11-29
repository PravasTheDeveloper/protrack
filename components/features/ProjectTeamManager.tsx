'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { Project } from '@/hooks/useFirestoreSync';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { AlertCircle, Plus, X } from 'lucide-react';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';
import { db, appId } from '@/lib/firebase';

interface ProjectTeamManagerProps {
    project: Project;
}

const TeamMemberAvatar = ({ member }: { member: any }) => {
    const [imageError, setImageError] = useState(false);
    const [userPhoto, setUserPhoto] = useState<string>('');

    useEffect(() => {
        const fetchUserPhoto = async () => {
            try {
                const userDoc = await getDoc(doc(db, 'users', member.userId));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData.photoURL) {
                        setUserPhoto(userData.photoURL);
                    }
                }
            } catch (error) {
                console.error(`Error fetching photo for ${member.userId}:`, error);
            }
        };
        if (member.userId) {
            fetchUserPhoto();
        }
    }, [member.userId]);

    const photoURL = member.photoURL || userPhoto;

    return (
        <>
            {photoURL && !imageError ? (
                <img
                    src={photoURL}
                    alt={member.name}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-slate-700 group-hover:ring-indigo-500 transition-all"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ring-2 ring-slate-700 group-hover:ring-indigo-500 transition-all">
                    <span className="text-white font-bold text-xl">{member.name.charAt(0).toUpperCase()}</span>
                </div>
            )}
        </>
    );
};

export default function ProjectTeamManager({ project }: ProjectTeamManagerProps) {
    const { teams, user } = useFirestore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedMemberId, setSelectedMemberId] = useState('');
    const [selectedRole, setSelectedRole] = useState('Member');

    const myTeam = teams?.find(t => t.ownerId === user?.uid || t.members.some(m => m.userId === user?.uid && (m.role === 'owner' || m.role === 'admin')));

    const availableMembers = myTeam?.members.filter(m =>
        !project.team?.some(pt => pt.userId === m.userId)
    ) || [];

    const handleAddMember = async () => {
        if (!selectedMemberId || !myTeam) return;

        const memberToAdd = myTeam.members.find(m => m.userId === selectedMemberId);
        if (!memberToAdd) return;

        const newTeamMember = {
            userId: memberToAdd.userId || '',
            email: memberToAdd.email,
            role: selectedRole,
            name: memberToAdd.email.split('@')[0],
            photoURL: ''
        };

        try {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const projectRef = doc(db, projectsPath, project.id);
            await updateDoc(projectRef, {
                team: arrayUnion(newTeamMember),
                memberIds: arrayUnion(newTeamMember.userId) // Add to memberIds for querying
            });
            setIsAddModalOpen(false);
            setSelectedMemberId('');
            setSelectedRole('Member');
        } catch (error) {
            console.error("Error adding member to project:", error);
            alert("Failed to add member");
        }
    };

    const handleRemoveMember = async (member: any) => {
        if (!confirm(`Remove ${member.name} from project?`)) return;
        try {
            const projectsPath = `/artifacts/${appId}/public/data/projects`;
            const projectRef = doc(db, projectsPath, project.id);
            await updateDoc(projectRef, {
                team: arrayRemove(member),
                memberIds: arrayRemove(member.userId) // Remove from memberIds
            });
        } catch (error) {
            console.error("Error removing member:", error);
            alert("Failed to remove member");
        }
    };

    return (
        <div className="space-y-4">
            {!myTeam && project.userId === user?.uid && (
                <Alert variant="destructive" className="bg-red-900/20 border-red-900/50 text-red-200 mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>No Team Found</AlertTitle>
                    <AlertDescription>
                        You need to create a team first before you can add members to this project.
                    </AlertDescription>
                </Alert>
            )}

            {project.userId === user?.uid && (
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-indigo-600/20 mb-4"
                >
                    <Plus size={16} /> Add Team Member
                </button>
            )}

            {/* Horizontal Scrollable Team Members */}
            <div className="flex gap-4 overflow-x-auto pb-2">
                {project.team?.map((member, index) => (
                    <div key={index} className="group relative flex-shrink-0">
                        <div className="flex flex-col items-center gap-2 min-w-[120px]">
                            {/* Avatar with Remove Button */}
                            <div className="relative">
                                <TeamMemberAvatar member={member} />
                                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-slate-900 bg-emerald-500" />
                                {project.userId === user?.uid && (
                                    <button
                                        onClick={() => handleRemoveMember(member)}
                                        className="absolute -top-1 -right-1 w-5 h-5 bg-slate-800 hover:bg-red-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                )}
                            </div>
                            {/* Name */}
                            <div className="text-center">
                                <p className="text-sm font-medium text-slate-200 truncate max-w-[120px]">{member.name}</p>
                                {/* Role Badge */}
                                <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-md ${member.role.toLowerCase().includes('client')
                                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                    : member.role.toLowerCase().includes('lead')
                                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                        : member.role.toLowerCase().includes('designer')
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                    }`}>
                                    {member.role}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
                {(!project.team || project.team.length === 0) && (
                    <p className="text-slate-500 text-sm text-center py-8 w-full">No team members assigned yet.</p>
                )}
            </div>

            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Team Member">
                <div className="space-y-4">
                    {!myTeam ? (
                        <p className="text-red-400">Please create a team first.</p>
                    ) : (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Select Member</label>
                                <select
                                    className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    value={selectedMemberId}
                                    onChange={(e) => setSelectedMemberId(e.target.value)}
                                >
                                    <option value="">Select a member...</option>
                                    {availableMembers.map(m => (
                                        <option key={m.userId} value={m.userId}>{m.email}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Role</label>
                                <select
                                    className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value)}
                                >
                                    <option value="Lead Developer">Lead Developer</option>
                                    <option value="Junior Developer">Junior Developer</option>
                                    <option value="Designer">Designer</option>
                                    <option value="Project Manager">Project Manager</option>
                                    <option value="Client">Client</option>
                                    <option value="Member">Member</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                                <button
                                    onClick={handleAddMember}
                                    disabled={!selectedMemberId}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Add Member
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
}
