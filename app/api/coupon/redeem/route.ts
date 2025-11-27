import { NextResponse } from 'next/server';
import { collection, query, where, getDocs, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { couponCode, userId } = body;

        if (!couponCode || !userId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Query for the coupon
        const q = query(collection(db, 'coupons'), where('cuponcode', '==', couponCode));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return NextResponse.json({ error: 'Invalid coupon code' }, { status: 400 });
        }

        const couponDoc = querySnapshot.docs[0];
        const couponData = couponDoc.data();

        // Check if already used
        if (couponData.cuponused) {
            return NextResponse.json({ error: 'this cupon is already used pelase try another' }, { status: 400 });
        }

        // Check expiration
        const validUntil = new Date(couponData.cuponValidDate);
        const now = new Date();
        // Reset time part for date comparison if needed, but simple comparison works
        if (validUntil < now) {
            return NextResponse.json({ error: 'This coupon has expired' }, { status: 400 });
        }

        // Mark as used
        await updateDoc(doc(db, 'coupons', couponDoc.id), {
            cuponused: true,
            usedBy: userId,
            usedAt: new Date().toISOString()
        });

        // Update user profile with coupon data
        await updateDoc(doc(db, 'users', userId), {
            redeemedCoupon: {
                ...couponData,
                cuponused: true,
                usedBy: userId,
                usedAt: new Date().toISOString()
            }
        });

        return NextResponse.json({ success: true, message: 'Coupon redeemed successfully' });

    } catch (error) {
        console.error('Error redeeming coupon:', error);
        return NextResponse.json({ error: 'Failed to redeem coupon' }, { status: 500 });
    }
}
