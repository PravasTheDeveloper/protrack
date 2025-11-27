'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Switch from '@/components/ui/Switch';
import { User, Briefcase, Globe, Github, Linkedin, MapPin, Code, Languages, CheckCircle, X, Camera, Loader2, Building2, Ticket } from 'lucide-react';
import { UserProfile } from '@/hooks/useFirestoreSync';
import { useToast } from '@/hooks/useToast';

interface EditProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentProfile: UserProfile;
}

export default function EditProfileModal({ isOpen, onClose, currentProfile }: EditProfileModalProps) {
    const { updateUserProfile } = useFirestore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Form State
    const [username, setUsername] = useState(currentProfile.username || '');
    const [role, setRole] = useState(currentProfile.role || '');
    const [experienceLevel, setExperienceLevel] = useState(currentProfile.experienceLevel || '');
    const [experience, setExperience] = useState<number>(currentProfile.experience || 0);
    const [portfolio, setPortfolio] = useState(currentProfile.portfolio || '');
    const [github, setGithub] = useState(currentProfile.github || '');
    const [about, setAbout] = useState(currentProfile.about || '');
    const [location, setLocation] = useState(currentProfile.location || '');
    const [skills, setSkills] = useState(currentProfile.skills?.join(', ') || '');
    const [languages, setLanguages] = useState(currentProfile.languages?.join(', ') || '');
    const [linkedIn, setLinkedIn] = useState(currentProfile.linkedIn || '');
    const [companymode, setCompanymode] = useState(currentProfile.companymode || false);

    // Image Upload State
    const [photoURL, setPhotoURL] = useState(currentProfile.photoURL || '');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(currentProfile.photoURL || null);

    // Coupon State
    const [showCouponInput, setShowCouponInput] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [verifyingCoupon, setVerifyingCoupon] = useState(false);

    // Update state when profile changes (e.g. re-opening modal)
    useEffect(() => {
        if (isOpen) {
            setUsername(currentProfile.username || '');
            setRole(currentProfile.role || '');
            setExperienceLevel(currentProfile.experienceLevel || '');
            setExperience(currentProfile.experience || 0);
            setPortfolio(currentProfile.portfolio || '');
            setGithub(currentProfile.github || '');
            setAbout(currentProfile.about || '');
            setLocation(currentProfile.location || '');
            setSkills(currentProfile.skills?.join(', ') || '');
            setLanguages(currentProfile.languages?.join(', ') || '');
            setLinkedIn(currentProfile.linkedIn || '');
            setCompanymode(currentProfile.companymode || false);
            setPhotoURL(currentProfile.photoURL || '');
            setPreviewUrl(currentProfile.photoURL || null);
            setImageFile(null);
            setShowCouponInput(false);
            setCouponCode('');
        }
    }, [isOpen, currentProfile]);

    const handleCompanyModeToggle = (checked: boolean) => {
        if (checked && !currentProfile.companymode) {
            // Trying to enable it, show coupon input
            setShowCouponInput(true);
        } else {
            // Disabling it, or it was already enabled (shouldn't happen with toggle logic usually but ok)
            setCompanymode(checked);
            setShowCouponInput(false);
        }
    };

    const verifyCoupon = async () => {
        if (!couponCode.trim()) return;
        setVerifyingCoupon(true);
        try {
            const response = await fetch('/api/coupon/redeem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    couponCode: couponCode.trim(),
                    userId: currentProfile.uid // Assuming uid is available on currentProfile
                }),
            });

            const data = await response.json();

            if (response.ok) {
                // Success!
                setCompanymode(true);
                setShowCouponInput(false);

                // Immediately update profile to persist the change and avoid coupon loss
                await updateUserProfile({
                    companymode: true
                });
                toast({
                    title: "Success",
                    description: "Coupon verified! Company Mode activated.",
                    type: "success"
                });
            } else {
                toast({
                    title: "Error",
                    description: data.error || "Invalid coupon code",
                    type: "error"
                });
            }
        } catch (error) {
            console.error("Error verifying coupon:", error);
            toast({
                title: "Error",
                description: "Failed to verify coupon. Please try again.",
                type: "error"
            });
        } finally {
            setVerifyingCoupon(false);
        }
    };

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
            let finalPhotoURL = photoURL;

            if (imageFile) {
                setUploading(true);
                const uploadedUrl = await uploadImage(imageFile);
                if (uploadedUrl) {
                    finalPhotoURL = uploadedUrl;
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
                photoURL: finalPhotoURL,
                companymode,
            });
            onClose();
            toast({
                title: "Profile Updated",
                description: "Your profile has been successfully updated.",
                type: "success"
            });
        } catch (error) {
            console.error("Error updating profile:", error);
            toast({
                title: "Error",
                description: "Failed to update profile. Please try again.",
                type: "error"
            });
        } finally {
            setLoading(false);
            setUploading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto h-screen w-screen">
            <div className="relative w-full max-w-3xl bg-[#0f172a] border border-slate-800 rounded-xl shadow-2xl my-8">
                <div className="p-6 border-b border-slate-800 bg-slate-900/50 rounded-t-xl flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
                        <p className="text-slate-400 mt-1">Update your personal information.</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="h-6 w-6" />
                    </button>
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
                        <p className="text-sm text-slate-400">Click to change profile picture</p>
                    </div>

                    {/* Company Mode Switch */}
                    <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                <Building2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Company Mode</h3>
                                <p className="text-xs text-slate-400">Enable features for company management.</p>
                            </div>
                        </div>
                        {companymode ? (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#28C76A]/10 border border-[#28C76A]/20 rounded-full">
                                <CheckCircle className="h-4 w-4 text-[#28C76A]" />
                                <span className="text-sm font-medium text-[#28C76A]">Activated</span>
                            </div>
                        ) : (
                            <Switch checked={companymode} onChange={handleCompanyModeToggle} />
                        )}
                    </div>

                    {showCouponInput && (
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 space-y-3 animate-in fade-in slide-in-from-top-2">
                            <div className="flex items-center gap-2 text-slate-300 text-sm">
                                <Ticket className="h-4 w-4 text-[#28C76A]" />
                                <span>Enter Coupon Code to Activate</span>
                            </div>
                            <div className="flex gap-2">
                                <Input
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                    placeholder="CPN-XXXX-XXXX"
                                    className="flex-1"
                                />
                                <Button
                                    type="button"
                                    onClick={verifyCoupon}
                                    disabled={verifyingCoupon || !couponCode.trim()}
                                    className="min-w-[100px]"
                                >
                                    {verifyingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify'}
                                </Button>
                            </div>
                        </div>
                    )}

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

                <div className="p-6 border-t border-slate-800 bg-slate-900/50 rounded-b-xl flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={loading || uploading} className="w-full md:w-auto min-w-[150px]">
                        {uploading ? (
                            <>Uploading Image <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                        ) : loading ? (
                            'Saving...'
                        ) : (
                            <>Save Changes <CheckCircle className="ml-2 h-4 w-4" /></>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
