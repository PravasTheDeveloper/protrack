import { NextResponse } from 'next/server';
import crypto from 'crypto';

const SECRET_KEY = 'protrack-secret-key-change-this-in-prod'; // In production, use process.env.SECRET_KEY

export async function POST(request: Request) {
    try {
        const { email, otp, hash, expiresAt } = await request.json();

        if (!email || !otp || !hash || !expiresAt) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Check expiration
        if (Date.now() > expiresAt) {
            return NextResponse.json({ error: 'OTP has expired' }, { status: 400 });
        }

        // Recompute hash
        const data = `${email}.${otp}.${expiresAt}`;
        const computedHash = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');

        // Verify hash
        if (computedHash === hash) {
            return NextResponse.json({ success: true });
        } else {
            return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
        }

    } catch (error: any) {
        console.error('Error verifying OTP:', error);
        return NextResponse.json({ error: 'Failed to verify OTP' }, { status: 500 });
    }
}
