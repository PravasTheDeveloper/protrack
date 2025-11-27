'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { User, Briefcase, Globe, Github, Linkedin, MapPin, Code, Languages, Smartphone, CheckCircle, Camera, Loader2 } from 'lucide-react';

export default function OnboardingModal() {
    const { userProfile, updateUserProfile, isAuthReady } = useFirestore();
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Form State
    const [username, setUsername] = useState('');
    const [role, setRole] = useState('');
    const [experienceLevel, setExperienceLevel] = useState('');
    const [experience, setExperience] = useState<number>(0);
    const [portfolio, setPortfolio] = useState('');
    const [github, setGithub] = useState('');
    const [about, setAbout] = useState('');
    const [location, setLocation] = useState('');
    const [skills, setSkills] = useState('');
    const [languages, setLanguages] = useState('');
    const [linkedIn, setLinkedIn] = useState('');

    // Image Upload State
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthReady && userProfile && !userProfile.informationdone) {
            setIsOpen(true);
            // Pre-fill email/name if available
            setUsername(userProfile.username || userProfile.displayName || '');
            if (userProfile.photoURL) {
                setPreviewUrl(userProfile.photoURL);
            }
        } else {
            setIsOpen(false);
        }
    }, [isAuthReady, userProfile]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const uploadImage = async (file: File): Promise<string | null> => {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            const data = await response.json();
            return data.secure_url;
        } catch (error) {
            console.error("Error uploading image:", error);
            return null;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let photoURL = userProfile?.photoURL;

            if (imageFile) {
                setUploading(true);
                const uploadedUrl = await uploadImage(imageFile);
                if (uploadedUrl) {
                    photoURL = uploadedUrl;
                }
                setUploading(false);
            }

            await updateUserProfile({
                username,
                role,
                experienceLevel,
                experience,
                portfolio,
                github,
                about,
                location,
                skills: skills.split(',').map(s => s.trim()).filter(Boolean),
                languages: languages.split(',').map(l => l.trim()).filter(Boolean),
                linkedIn,
                informationdone: true,
                devices: ['Web'], // Default device
                photoURL,
            });
            setIsOpen(false);
        } catch (error) {
            console.error("Failed to update profile", error);
            alert("Failed to save profile. Please try again.");
        } finally {
            setLoading(false);
            setUploading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="relative w-full max-w-3xl bg-[#0f172a] border border-slate-800 rounded-xl shadow-2xl my-8">
                <div className="p-6 border-b border-slate-800 bg-slate-900/50 rounded-t-xl">
                    <h2 className="text-2xl font-bold text-white">Complete Your Profile</h2>
                    <p className="text-slate-400 mt-1">Please provide the following information to access ProjTrack.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">

                    {/* Profile Picture Upload */}
                    <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="relative group cursor-pointer">
                            <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-slate-800 bg-slate-900">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Profile Preview" className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center text-slate-500">
                                        <User className="h-10 w-10" />
                                    </div>
                                )}
                            </div>
                            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="h-8 w-8 text-white" />
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleImageChange}
                            />
                        </div>
                        <p className="text-sm text-slate-400">Upload Profile Picture (Optional)</p>
                    </div>

                    {/* Section 1: Basic Info */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#28C76A] flex items-center gap-2">
                            <User className="h-5 w-5" /> Basic Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Username *"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="johndoe"
                                required
                            />
                            <Input
                                label="Location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="City, Country"
                                icon={MapPin}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-slate-200 mb-2 block">About</label>
                            <textarea
                                className="w-full h-24 rounded-md border border-slate-800 bg-[#020817] px-3 py-2 text-sm text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                placeholder="Tell us a bit about yourself..."
                                value={about}
                                onChange={(e) => setAbout(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Section 2: Professional Info */}
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                        <h3 className="text-lg font-semibold text-[#28C76A] flex items-center gap-2">
                            <Briefcase className="h-5 w-5" /> Professional Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Role *"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                placeholder="e.g. Full Stack Developer"
                                required
                            />
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Experience Level *</label>
                                <select
                                    className="flex h-9 w-full rounded-md border border-slate-800 bg-[#020817] px-3 py-1 text-sm text-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                    value={experienceLevel}
                                    onChange={(e) => setExperienceLevel(e.target.value)}
                                    required
                                >
                                    <option value="">Select Level</option>
                                    <option value="Junior">Junior</option>
                                    <option value="Mid-Level">Mid-Level</option>
                                    <option value="Senior">Senior</option>
                                    <option value="Lead">Lead</option>
                                </select>
                            </div>
                            <Input
                                label="Years of Experience *"
                                type="number"
                                value={experience}
                                onChange={(e) => setExperience(Number(e.target.value))}
                                placeholder="5"
                                required
                            />
                            <Input
                                label="Portfolio URL *"
                                value={portfolio}
                                onChange={(e) => setPortfolio(e.target.value)}
                                placeholder="https://..."
                                icon={Globe}
                                required
                            />
                        </div>
                    </div>

                    {/* Section 3: Skills & Socials */}
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                        <h3 className="text-lg font-semibold text-[#28C76A] flex items-center gap-2">
                            <Code className="h-5 w-5" /> Skills & Socials
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Skills (comma separated)"
                                value={skills}
                                onChange={(e) => setSkills(e.target.value)}
                                placeholder="React, Node.js, TypeScript"
                                icon={Code}
                            />
                            <Input
                                label="Languages (comma separated)"
                                value={languages}
                                onChange={(e) => setLanguages(e.target.value)}
                                placeholder="English, Spanish"
                                icon={Languages}
                            />
                            <Input
                                label="GitHub URL"
                                value={github}
                                onChange={(e) => setGithub(e.target.value)}
                                placeholder="https://github.com/..."
                                icon={Github}
                            />
                            <Input
                                label="LinkedIn URL"
                                value={linkedIn}
                                onChange={(e) => setLinkedIn(e.target.value)}
                                placeholder="https://linkedin.com/in/..."
                                icon={Linkedin}
                            />
                        </div>
                    </div>

                </form>

                <div className="p-6 border-t border-slate-800 bg-slate-900/50 rounded-b-xl flex justify-end">
                    <Button onClick={handleSubmit} disabled={loading || uploading} className="w-full md:w-auto min-w-[150px]">
                        {uploading ? (
                            <>Uploading Image <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                        ) : loading ? (
                            'Saving Profile...'
                        ) : (
                            <>Complete Profile <CheckCircle className="ml-2 h-4 w-4" /></>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
