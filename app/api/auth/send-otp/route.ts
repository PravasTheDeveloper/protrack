import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const SECRET_KEY = 'protrack-secret-key-change-this-in-prod'; // In production, use process.env.SECRET_KEY

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Set expiration (5 minutes)
        const expiresAt = Date.now() + 5 * 60 * 1000;

        // Create hash for verification: HMAC(email + otp + expiresAt)
        const data = `${email}.${otp}.${expiresAt}`;
        const hash = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');

        // Configure Transporter
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        // Send Email
        await transporter.sendMail({
            from: `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_FROM_EMAIL}>`,
            to: email,
            subject: 'Your Verification Code - Pro Track',
            text: `Your verification code is: ${otp}. It expires in 5 minutes.`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                    <h2 style="color: #28C76A;">Pro Track Verification</h2>
                    <p>Please use the following code to verify your email address:</p>
                    <h1 style="font-size: 32px; letter-spacing: 5px; color: #333;">${otp}</h1>
                    <p>This code will expire in 5 minutes.</p>
                    <p style="font-size: 12px; color: #888;">If you didn't request this, please ignore this email.</p>
                </div>
            `,
        });

        // Return hash and expiration to client (OTP is NOT returned)
        return NextResponse.json({ hash, expiresAt });

    } catch (error: any) {
        console.error('Error sending OTP:', error);
        return NextResponse.json({ error: 'Failed to send verification email' }, { status: 500 });
    }
}
