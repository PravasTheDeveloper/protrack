'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from '@/hooks/useFirestoreSync';
import { User, Briefcase, MapPin, Globe, Github, Linkedin, Code, Languages, Calendar, Mail, Smartphone, Edit, Building2 } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import EditProfileModal from '@/components/features/EditProfileModal';

export default function ProfilePage() {
    const { id } = useParams();
    const { db, user } = useFirestore();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [imageError, setImageError] = useState(false);

    const isOwnProfile = user?.uid === id;

    useEffect(() => {
        const fetchProfile = async () => {
            if (!db || !id) return;
            try {
                const docRef = doc(db, 'users', id as string);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProfile(docSnap.data() as UserProfile);
                } else {
                    setProfile(null);
                }
            } catch (error) {
                console.error("Error fetching profile:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [db, id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#28C76A]"></div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-slate-400">
                <User className="h-16 w-16 mb-4 opacity-50" />
                <h2 className="text-xl font-semibold">User not found</h2>
            </div>
        );
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header Section */}
            <div className="relative">
                {/* Banner */}
                <div className="h-48 w-full bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl border border-slate-800 overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                </div>

                {/* Profile Info */}
                <div className="absolute -bottom-16 left-8 flex items-end gap-6">
                    <div className="h-32 w-32 rounded-full border-4 border-[#020817] bg-[#0f172a] flex items-center justify-center shadow-xl overflow-hidden">
                        {profile.photoURL && !imageError ? (
                            <img
                                src={profile.photoURL}
                                alt={profile.displayName}
                                className="h-full w-full object-cover"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="h-full w-full bg-gradient-to-tr from-[#28C76A] to-emerald-600 flex items-center justify-center text-[#020817]">
                                <span className="text-4xl font-bold">{getInitials(profile.displayName || profile.username || 'U')}</span>
                            </div>
                        )}
                    </div>
                    <div className="mb-4 flex-1">
                        <div className="flex items-center gap-3 mt-2">
                            <h1 className="text-3xl font-bold text-white">{profile.displayName || profile.username}</h1>
                            {profile.companymode && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
                                    <Building2 className="w-3 h-3 mr-1" /> Company Mode
                                </span>
                            )}
                        </div>
                        <p className="text-slate-400 flex items-center gap-2 mt-1">
                            {profile.role || 'Member'}
                            {profile.experienceLevel && <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-300 border border-slate-700">{profile.experienceLevel}</span>}
                        </p>
                    </div>
                    {isOwnProfile && (
                        <div className="mb-4">
                            <Button onClick={() => setIsEditModalOpen(true)} variant="outline" className="bg-slate-900/80 backdrop-blur-sm border-slate-700 hover:bg-slate-800">
                                <Edit className="h-4 w-4 mr-2" /> Edit Profile
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {isOwnProfile && (
                <EditProfileModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    currentProfile={profile}
                />
            )}

            <div className="pt-20 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: About & Contact */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6 bg-[#0f172a] border-[#1e293b]">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <User className="h-5 w-5 text-[#28C76A]" /> About
                        </h3>
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {profile.about || "No bio provided."}
                        </p>
                    </Card>

                    <Card className="p-6 bg-[#0f172a] border-[#1e293b]">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-[#28C76A]" /> Experience & Skills
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-sm font-medium text-slate-400 mb-2">Experience</h4>
                                <div className="flex items-center gap-2 text-slate-200">
                                    <span className="text-2xl font-bold text-white">{profile.experience || 0}</span>
                                    <span>Years of Experience</span>
                                </div>
                            </div>

                            {profile.skills && profile.skills.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-400 mb-2">Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.skills.map((skill, index) => (
                                            <span key={index} className="px-3 py-1 bg-slate-800/50 border border-slate-700 rounded-full text-sm text-slate-300">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {profile.languages && profile.languages.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-400 mb-2">Languages</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.languages.map((lang, index) => (
                                            <span key={index} className="px-3 py-1 bg-slate-800/50 border border-slate-700 rounded-full text-sm text-slate-300">
                                                {lang}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Right Column: Details & Socials */}
                <div className="space-y-6">
                    <Card className="p-6 bg-[#0f172a] border-[#1e293b]">
                        <h3 className="text-lg font-semibold text-white mb-4">Details</h3>
                        <div className="space-y-4">
                            {profile.location && (
                                <div className="flex items-start gap-3 text-slate-300">
                                    <MapPin className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-slate-500">Location</p>
                                        <p>{profile.location}</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-start gap-3 text-slate-300">
                                <Mail className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-xs text-slate-500">Email</p>
                                    <p className="break-all">{profile.email}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 text-slate-300">
                                <Calendar className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-xs text-slate-500">Joined</p>
                                    <p>{profile.createdAt?.toDate ? profile.createdAt.toDate().toLocaleDateString() : 'Unknown'}</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-[#0f172a] border-[#1e293b]">
                        <h3 className="text-lg font-semibold text-white mb-4">Socials</h3>
                        <div className="space-y-3">
                            {profile.portfolio && (
                                <a href={profile.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors text-slate-300 hover:text-white group">
                                    <Globe className="h-5 w-5 text-[#28C76A]" />
                                    <span className="flex-1 truncate">Portfolio</span>
                                </a>
                            )}
                            {profile.github && (
                                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors text-slate-300 hover:text-white group">
                                    <Github className="h-5 w-5 text-white" />
                                    <span className="flex-1 truncate">GitHub</span>
                                </a>
                            )}
                            {profile.linkedIn && (
                                <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors text-slate-300 hover:text-white group">
                                    <Linkedin className="h-5 w-5 text-blue-500" />
                                    <span className="flex-1 truncate">LinkedIn</span>
                                </a>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
