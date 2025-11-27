'use client';

import React from 'react';
import { UserProfile } from '@/hooks/useFirestoreSync';
import { X, User, Briefcase, MapPin, Globe, Github, Linkedin, Mail, Calendar, Building2 } from 'lucide-react';
import Card from '@/components/ui/Card';

interface ViewProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    profile: UserProfile | null;
}

export default function ViewProfileModal({ isOpen, onClose, profile }: ViewProfileModalProps) {
    if (!isOpen || !profile) return null;

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl bg-[#0f172a] border border-slate-800 rounded-xl shadow-2xl my-8">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 z-10 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-colors"
                >
                    <X className="h-5 w-5" />
                </button>

                {/* Header / Banner */}
                <div className="relative h-32 bg-gradient-to-r from-slate-900 to-slate-800 rounded-t-xl overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                </div>

                <div className="px-6 pb-6">
                    {/* Profile Image & Basic Info */}
                    <div className="relative -mt-12 flex flex-col sm:flex-row items-center sm:items-end gap-4 mb-6">
                        <div className="h-24 w-24 rounded-full border-4 border-[#0f172a] bg-[#0f172a] flex items-center justify-center shadow-xl overflow-hidden shrink-0">
                            {profile.photoURL ? (
                                <img src={profile.photoURL} alt={profile.displayName} className="h-full w-full object-cover" />
                            ) : (
                                <div className="h-full w-full bg-gradient-to-tr from-[#28C76A] to-emerald-600 flex items-center justify-center text-[#020817]">
                                    <span className="text-2xl font-bold">{getInitials(profile.displayName || profile.username || 'U')}</span>
                                </div>
                            )}
                        </div>
                        <div className="text-center sm:text-left flex-1 min-w-0">
                            <h2 className="text-2xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                                {profile.displayName || profile.username}
                                {profile.companymode && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
                                        <Building2 className="w-3 h-3 mr-1" /> Company
                                    </span>
                                )}
                            </h2>
                            <p className="text-slate-400 flex items-center justify-center sm:justify-start gap-2 text-sm">
                                {profile.role || 'Member'}
                                {profile.experienceLevel && (
                                    <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-300 border border-slate-700">
                                        {profile.experienceLevel}
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* About */}
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                                    <User className="h-4 w-4 text-[#28C76A]" /> About
                                </h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    {profile.about || "No bio provided."}
                                </p>
                            </div>

                            {/* Skills */}
                            {profile.skills && profile.skills.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-300 mb-2">Skills</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.skills.map((skill, index) => (
                                            <span key={index} className="px-2 py-1 bg-slate-800/50 border border-slate-700 rounded-full text-xs text-slate-300">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Details */}
                        <div className="space-y-4">
                            <div className="bg-slate-900/50 rounded-lg p-4 space-y-3 border border-slate-800">
                                {profile.location && (
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <MapPin className="h-4 w-4 text-slate-500" />
                                        <span>{profile.location}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 text-sm text-slate-300">
                                    <Mail className="h-4 w-4 text-slate-500" />
                                    <span className="truncate">{profile.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-300">
                                    <Calendar className="h-4 w-4 text-slate-500" />
                                    <span>Joined {profile.createdAt?.toDate ? profile.createdAt.toDate().toLocaleDateString() : 'Unknown'}</span>
                                </div>
                            </div>

                            {/* Socials */}
                            <div className="flex flex-wrap gap-2">
                                {profile.portfolio && (
                                    <a href={profile.portfolio} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                                        <Globe className="h-4 w-4" />
                                    </a>
                                )}
                                {profile.github && (
                                    <a href={profile.github} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                                        <Github className="h-4 w-4" />
                                    </a>
                                )}
                                {profile.linkedIn && (
                                    <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-700 transition-colors">
                                        <Linkedin className="h-4 w-4" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
