'use client';

import React, { useState } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Link from 'next/link';
import { Layers, CheckCircle, Mail, Lock, User, ArrowRight, ArrowLeft } from 'lucide-react';
import { fetchSignInMethodsForEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function SignupPage() {
    const { registerWithEmail } = useFirestore();

    // Steps: 1 = Details, 2 = Verification, 3 = Password
    const [step, setStep] = useState(1);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Verification State
    const [hash, setHash] = useState('');
    const [expiresAt, setExpiresAt] = useState(0);

    // UI State
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // --- Step 1: Send OTP ---
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Basic Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address.');
            setLoading(false);
            return;
        }

        try {
            // Check if email exists
            if (auth) {
                const methods = await fetchSignInMethodsForEmail(auth, email);
                if (methods.length > 0) {
                    setError('Email is already in use. Please sign in.');
                    setLoading(false);
                    return;
                }
            }

            // Send OTP
            const res = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to send verification code');

            setHash(data.hash);
            setExpiresAt(data.expiresAt);
            setStep(2);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Step 2: Verify OTP ---
    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, hash, expiresAt }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Invalid code');

            setStep(3);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Step 3: Set Password & Register ---
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Password Validation
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            setLoading(false);
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            setError('Password must be at least 8 characters, include uppercase, lowercase, number, and special character.');
            setLoading(false);
            return;
        }

        try {
            await registerWithEmail(name, email, password);
            // Redirect handled by FirestoreProvider or router push if needed, 
            // but registerWithEmail usually signs in automatically.
        } catch (err: any) {
            setError(err.message || 'Failed to create account');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#020817] p-4">
            <Card className="w-full max-w-md p-8 bg-[#0f172a] border-[#1e293b]">
                <div className="flex flex-col items-center mb-8">
                    <div className="h-12 w-12 bg-gradient-to-br from-[#28C76A] to-[#10b981] rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/20 mb-4">
                        <Layers className="h-6 w-6 text-[#020817]" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">
                        {step === 1 && "Create Account"}
                        {step === 2 && "Verify Email"}
                        {step === 3 && "Set Password"}
                    </h1>
                    <p className="text-slate-400 mt-2 text-center">
                        {step === 1 && "Join ProjTrack today"}
                        {step === 2 && `Enter the code sent to ${email}`}
                        {step === 3 && "Secure your account"}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-6">
                        {error}
                    </div>
                )}

                {/* --- Step 1: Details --- */}
                {step === 1 && (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <Input
                            label="Full Name"
                            icon={User}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            required
                        />
                        <Input
                            label="Email"
                            type="email"
                            icon={Mail}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Sending Code...' : 'Verify Email'} <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </form>
                )}

                {/* --- Step 2: Verification --- */}
                {step === 2 && (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <Input
                            label="Verification Code"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="123456"
                            className="text-center tracking-widest text-lg"
                            required
                        />
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify Code'}
                        </Button>
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="w-full text-sm text-slate-400 hover:text-white mt-2"
                        >
                            Change Email
                        </button>
                    </form>
                )}

                {/* --- Step 3: Password --- */}
                {step === 3 && (
                    <form onSubmit={handleRegister} className="space-y-4">
                        <Input
                            label="Password"
                            type="password"
                            icon={Lock}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                        <Input
                            label="Confirm Password"
                            type="password"
                            icon={Lock}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                        <div className="text-xs text-slate-500 space-y-1 p-2 bg-slate-900/50 rounded border border-slate-800">
                            <p>Password must contain:</p>
                            <ul className="list-disc pl-4 space-y-0.5">
                                <li className={password.length >= 8 ? "text-[#28C76A]" : ""}>At least 8 characters</li>
                                <li className={/[A-Z]/.test(password) ? "text-[#28C76A]" : ""}>One uppercase letter</li>
                                <li className={/[a-z]/.test(password) ? "text-[#28C76A]" : ""}>One lowercase letter</li>
                                <li className={/[0-9]/.test(password) ? "text-[#28C76A]" : ""}>One number</li>
                                <li className={/[@$!%*?&]/.test(password) ? "text-[#28C76A]" : ""}>One special character</li>
                            </ul>
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Creating Account...' : 'Sign Up'} <CheckCircle className="ml-2 h-4 w-4" />
                        </Button>
                    </form>
                )}

                <div className="mt-6 text-center text-sm">
                    <span className="text-slate-400">Already have an account? </span>
                    <Link href="/login" className="text-[#28C76A] hover:underline font-medium">
                        Sign in
                    </Link>
                </div>
            </Card>
        </div>
    );
}
