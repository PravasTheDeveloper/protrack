'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { useFirestoreSync, Project, Expense, Workfolder, UserProfile, Team, Invitation } from '@/hooks/useFirestoreSync';
import { Firestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { Auth, signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { googleProvider } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';

interface FirestoreContextType {
    userId: string | null;
    user: any | null;
    userProfile: UserProfile | null;
    isAuthReady: boolean;
    projects: Project[] | null;
    expenses: Expense[];
    workfolders: Workfolder[];
    teams: Team[] | null;
    invitations: Invitation[] | null;
    db: Firestore | null;
    auth: Auth | null;
    signInWithGoogle: () => Promise<void>;
    loginWithEmail: (email: string, pass: string) => Promise<void>;
    registerWithEmail: (name: string, email: string, pass: string) => Promise<void>;
    logout: () => Promise<void>;
    updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const FirestoreContext = createContext<FirestoreContextType>({
    userId: null,
    user: null,
    userProfile: null,
    isAuthReady: false,
    projects: null,
    expenses: [],
    workfolders: [],
    teams: null,
    invitations: null,
    db: null,
    auth: null,
    signInWithGoogle: async () => { },
    loginWithEmail: async () => { },
    registerWithEmail: async () => { },
    logout: async () => { },
    updateUserProfile: async () => { },
});

export const useFirestore = () => useContext(FirestoreContext);

export const FirestoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const firestoreData = useFirestoreSync();
    const { userId, user, userProfile, isAuthReady, projects, expenses, workfolders, teams, invitations, db, auth } = firestoreData; // Destructure from firestoreData
    const router = useRouter();
    const pathname = usePathname();

    const createUserDocument = async (user: any, name?: string) => {
        if (!db) return;
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            try {
                await setDoc(userRef, {
                    uid: user.uid,
                    email: user.email,
                    displayName: name || user.displayName,
                    photoURL: user.photoURL,
                    informationdone: false,
                    createdAt: serverTimestamp(),
                });
            } catch (error) {
                console.error("Error creating user document", error);
            }
        }
    };

    const signInWithGoogle = async () => {
        if (!auth) return;
        try {
            const result = await signInWithPopup(auth, googleProvider);
            await createUserDocument(result.user);
            router.push('/');
        } catch (error) {
            console.error("Google Sign In Error", error);
            throw error;
        }
    };

    const loginWithEmail = async (email: string, pass: string) => {
        if (!auth) return;
        try {
            await signInWithEmailAndPassword(auth, email, pass);
            router.push('/');
        } catch (error) {
            console.error("Login Error", error);
            throw error;
        }
    };

    const registerWithEmail = async (name: string, email: string, pass: string) => {
        if (!auth) return;
        try {
            const result = await createUserWithEmailAndPassword(auth, email, pass);
            await updateProfile(result.user, { displayName: name });
            await createUserDocument(result.user, name);
            router.push('/');
        } catch (error) {
            console.error("Registration Error", error);
            throw error;
        }
    };

    const logout = async () => {
        if (!auth) return;
        try {
            await signOut(auth);
            router.push('/login');
        } catch (error) {
            console.error("Logout Error", error);
        }
    };

    const updateUserProfile = async (data: Partial<UserProfile>) => {
        if (!db || !userId) return;
        const userRef = doc(db, 'users', userId);
        try {
            await setDoc(userRef, data, { merge: true });
        } catch (error) {
            console.error("Error updating user profile", error);
            throw error;
        }
    };

    // Route Protection
    useEffect(() => {
        if (isAuthReady && !userId) {
            if (pathname !== '/login' && pathname !== '/signup') {
                router.push('/login');
            }
        }
    }, [isAuthReady, userId, pathname, router]);

    const value = {
        ...firestoreData,
        projects: projects ?? null,
        invitations: invitations ?? null,
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        updateUserProfile
    };

    return (
        <FirestoreContext.Provider value={value}>
            {children}
        </FirestoreContext.Provider>
    );
};
