import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const SECRET_KEY = process.env.NEXTAUTH_SECRET || 'your-secret-key-should-be-in-env';

export async function POST(request: Request) {
    try {
        // Generate a 6-character alphanumeric OTP
        const otp = Math.random().toString(36).substring(2, 8).toUpperCase();

        // Create a hash of the OTP + Secret for verification
        const data = `${otp}.${SECRET_KEY}`;
        const hash = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');
        const fullHash = `${hash}.${Date.now()}`;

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

        // Send Email to the specific admin email
        await transporter.sendMail({
            from: `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_FROM_EMAIL}>`,
            to: 'info.pravas.cs@gmail.com', // Hardcoded as requested
            subject: 'Coupon Creation Verification Code',
            text: `Your verification code for creating a coupon is: ${otp}. It expires in 5 minutes.`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                    <h2 style="color: #28C76A;">Coupon Creation Verification</h2>
                    <p>You are attempting to create a new coupon.</p>
                    <p>Your verification code is:</p>
                    <h1 style="font-size: 32px; letter-spacing: 5px; background: #f0f0f0; padding: 10px; display: inline-block; border-radius: 5px;">${otp}</h1>
                    <p>This code expires in 5 minutes.</p>
                    <p>If you didn't request this, please ignore this email.</p>
                </div>
            `,
        });

        return NextResponse.json({ hash: fullHash, message: 'OTP sent successfully' });

    } catch (error) {
        console.error('Error sending OTP:', error);
        return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
    }
}
