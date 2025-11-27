'use client';

import React, { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Ticket, CheckCircle, Send, Loader2, Lock } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

export default function CreateCouponPage() {
    const { toast } = useToast();
    const [step, setStep] = useState<'form' | 'verify' | 'success'>('form');
    const [loading, setLoading] = useState(false);

    // Form Data
    const [couponName, setCouponName] = useState('');
    const [validDate, setValidDate] = useState('');

    // Verification Data
    const [otp, setOtp] = useState('');
    const [hash, setHash] = useState('');
    const [createdCoupon, setCreatedCoupon] = useState<any>(null);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!couponName || !validDate) return;

        setLoading(true);
        try {
            const response = await fetch('/api/coupon/send-otp', {
                method: 'POST',
            });

            const data = await response.json();

            if (response.ok) {
                setHash(data.hash);
                setStep('verify');
                toast({
                    title: "Code Sent",
                    description: "Verification code sent to your email.",
                    type: "success"
                });
            } else {
                toast({
                    title: "Error",
                    description: data.error || 'Failed to send verification code',
                    type: "error"
                });
            }
        } catch (error) {
            console.error("Error sending OTP:", error);
            toast({
                title: "Error",
                description: "An error occurred. Please try again.",
                type: "error"
            });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyAndCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!otp) return;

        setLoading(true);
        try {
            const response = await fetch('/api/coupon/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    couponName,
                    validDate,
                    otp,
                    hash
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setCreatedCoupon({
                    name: couponName,
                    code: data.couponCode,
                    validUntil: validDate
                });
                setStep('success');
                toast({
                    title: "Success",
                    description: "Coupon created successfully!",
                    type: "success"
                });
            } else {
                toast({
                    title: "Error",
                    description: data.error || 'Verification failed',
                    type: "error"
                });
            }
        } catch (error) {
            console.error("Error creating coupon:", error);
            toast({
                title: "Error",
                description: "An error occurred. Please try again.",
                type: "error"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
            <Card className="w-full max-w-md bg-[#0f172a] border border-slate-800 p-8 shadow-2xl">
                <div className="flex flex-col items-center mb-6">
                    <div className="h-16 w-16 rounded-full bg-[#28C76A]/10 flex items-center justify-center mb-4">
                        <Ticket className="h-8 w-8 text-[#28C76A]" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Create Coupon</h1>
                    <p className="text-slate-400 text-center mt-2">
                        {step === 'form' && "Enter coupon details to start."}
                        {step === 'verify' && "Enter the code sent to your email."}
                        {step === 'success' && "Coupon created successfully!"}
                    </p>
                </div>

                {step === 'form' && (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <Input
                            label="Coupon Name"
                            value={couponName}
                            onChange={(e) => setCouponName(e.target.value)}
                            placeholder="e.g. Summer Sale"
                            required
                        />
                        <Input
                            label="Valid Until"
                            type="date"
                            value={validDate}
                            onChange={(e) => setValidDate(e.target.value)}
                            required
                        />

                        <Button type="submit" disabled={loading} className="w-full mt-4">
                            {loading ? (
                                <>Sending Code <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                            ) : (
                                <>Create & Verify <Send className="ml-2 h-4 w-4" /></>
                            )}
                        </Button>
                    </form>
                )}

                {step === 'verify' && (
                    <form onSubmit={handleVerifyAndCreate} className="space-y-4">
                        <div className="bg-slate-800/50 p-4 rounded-lg mb-4">
                            <p className="text-sm text-slate-300 text-center">
                                We've sent a verification code to <span className="text-white font-medium">info.pravas.cs@gmail.com</span>
                            </p>
                        </div>

                        <Input
                            label="Verification Code"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="e.g. 342XT8"
                            required
                            className="text-center tracking-widest text-lg"
                        />

                        <Button type="submit" disabled={loading} className="w-full mt-4">
                            {loading ? (
                                <>Verifying <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                            ) : (
                                <>Verify & Create <CheckCircle className="ml-2 h-4 w-4" /></>
                            )}
                        </Button>

                        <button
                            type="button"
                            onClick={() => setStep('form')}
                            className="w-full text-center text-sm text-slate-500 hover:text-slate-300 mt-2"
                        >
                            Back to details
                        </button>
                    </form>
                )}

                {step === 'success' && (
                    <div className="space-y-6 text-center">
                        <div className="bg-[#28C76A]/10 border border-[#28C76A]/20 p-6 rounded-xl">
                            <p className="text-sm text-[#28C76A] mb-2">Coupon Code</p>
                            <h2 className="text-3xl font-mono font-bold text-white tracking-wider">{createdCoupon?.code}</h2>
                        </div>

                        <div className="space-y-2 text-left bg-slate-800/30 p-4 rounded-lg">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Name:</span>
                                <span className="text-white">{createdCoupon?.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Valid Until:</span>
                                <span className="text-white">{createdCoupon?.validUntil}</span>
                            </div>
                        </div>

                        <Button onClick={() => {
                            setStep('form');
                            setCouponName('');
                            setValidDate('');
                            setOtp('');
                        }} className="w-full">
                            Create Another
                        </Button>
                    </div>
                )}
            </Card>
        </div>
    );
}
