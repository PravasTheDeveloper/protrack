import { useState, useEffect } from 'react';
import {
    signInAnonymously, signInWithCustomToken, onAuthStateChanged, User
} from 'firebase/auth';
import {
    collection, query, where, onSnapshot, Firestore, DocumentData, doc
} from 'firebase/firestore';
import { auth, db, appId, initialAuthToken } from '@/lib/firebase';

export interface Project {
    id: string;
    name: string;
    description: string;
    budget: number;
    deadline: string;
    status: string;
    userId: string;
    startDate?: string;
    clientName?: string;
    team?: {
        userId: string;
        role: string;
        email: string;
        name: string;
        photoURL?: string;
    }[];
}

export interface Expense {
    id: string;
    projectId: string;
    amount: number;
    description: string;
    category: string;
    date: string;
    userId: string;
}

export interface Workfolder {
    id: string;
    name: string;
    description: string;
    userId: string;
    createdAt: any;
}

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    informationdone: boolean;
    username?: string;
    role?: string;
    experienceLevel?: string;
    experience?: number;
    portfolio?: string;
    github?: string;
    about?: string;
    location?: string;
    skills?: string[];
    languages?: string[];
    linkedIn?: string;
    devices?: string[];
    companymode?: boolean;
    createdAt?: any;
}

export interface TeamMember {
    userId?: string;
    email: string;
    role: 'owner' | 'admin' | 'member';
    status: 'active' | 'pending';
    joinedAt: any;
}

export interface Invitation {
    id: string;
    teamId: string;
    teamName: string;
    inviterId: string;
    inviterName: string;
    inviteeId: string;
    inviteeEmail: string;
    status: 'pending' | 'accepted' | 'declined';
    createdAt: any;
}

export interface Team {
    id: string;
    name: string;
    ownerId: string;
    memberIds: string[]; // For efficient querying
    members: TeamMember[];
    createdAt: any;
}

/**
 * Custom hook to manage Firebase auth and data synchronization.
 */
export const useFirestoreSync = () => {
    const [userId, setUserId] = useState<string | null>(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [projects, setProjects] = useState<Project[] | null>(null);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [workfolders, setWorkfolders] = useState<Workfolder[]>([]);
    const [teams, setTeams] = useState<Team[] | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

    const [user, setUser] = useState<User | null>(null);

    const [invitations, setInvitations] = useState<Invitation[] | null>(null);

    // 1. Authentication and Initialization
    useEffect(() => {
        if (!auth) return;

        const unsubscribe = onAuthStateChanged(auth, (u: User | null) => {
            setUser(u);
            if (u) {
                setUserId(u.uid);
                setIsAuthReady(true);
            } else {
                setUserId(null);
                setIsAuthReady(true); // Ready but not logged in
            }
        });

        return () => unsubscribe();
    }, []);

    // 2. Data Synchronization
    useEffect(() => {
        if (!isAuthReady || !db || !userId) {
            setProjects(null);
            setExpenses([]);
            setWorkfolders([]);
            setTeams(null);
            setInvitations(null);
            return;
        }

        const projectsPath = `/artifacts/${appId}/public/data/projects`;
        const expensesPath = `/artifacts/${appId}/public/data/expenses`;

        const qProjects = query(collection(db, projectsPath), where("userId", "==", userId));
        const qExpenses = query(collection(db, expensesPath), where("userId", "==", userId));

        // Projects Listeners (Owned + Member)
        let ownedProjects: Project[] = [];
        let memberProjects: Project[] = [];

        const updateProjects = () => {
            const allProjects = [...ownedProjects, ...memberProjects];
            // Deduplicate by ID
            const uniqueProjects = Array.from(new Map(allProjects.map(p => [p.id, p])).values());
            setProjects(uniqueProjects);
        };

        const unsubscribeProjects = onSnapshot(qProjects, (snapshot) => {
            ownedProjects = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Project));
            updateProjects();
        }, (error) => {
            console.error("Error fetching owned projects:", error);
        });

        const qMemberProjects = query(collection(db, projectsPath), where("memberIds", "array-contains", userId));
        const unsubscribeMemberProjects = onSnapshot(qMemberProjects, (snapshot) => {
            memberProjects = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Project));
            updateProjects();
        }, (error) => {
            console.error("Error fetching member projects:", error);
        });

        // Listener for Expenses
        const unsubscribeExpenses = onSnapshot(qExpenses, (snapshot) => {
            const expenseList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Expense));
            setExpenses(expenseList);
        }, (error) => {
            console.error("Error fetching expenses:", error);
        });

        // Listener for Workfolders
        const workfoldersPath = `/artifacts/${appId}/public/data/workfolders`;
        const qWorkfolders = query(collection(db, workfoldersPath), where("userId", "==", userId));

        const unsubscribeWorkfolders = onSnapshot(qWorkfolders, (snapshot) => {
            const workfolderList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Workfolder));
            setWorkfolders(workfolderList);
        }, (error) => {
            console.error("Error fetching workfolders:", error);
        });

        // Listener for User Profile
        const userProfileRef = doc(db, "users", userId);
        const unsubscribeUserProfile = onSnapshot(userProfileRef, (docSnap) => {
            if (docSnap.exists()) {
                setUserProfile(docSnap.data() as UserProfile);
            } else {
                setUserProfile(null);
            }
        }, (error) => {
            console.error("Error fetching user profile:", error);
        });

        // Listener for Teams (where user is a member)
        // We use memberIds array-contains query for efficiency
        const teamsPath = `/artifacts/${appId}/public/data/teams`;
        const qTeams = query(collection(db, teamsPath), where("memberIds", "array-contains", userId));

        const unsubscribeTeams = onSnapshot(qTeams, (snapshot) => {
            const teamList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Team));
            setTeams(teamList);
        }, (error) => {
            console.error("Error fetching teams:", error);
        });

        // Listener for Invitations (where user is the invitee)
        const invitationsPath = `/artifacts/${appId}/public/data/invitations`;
        const qInvitations = query(
            collection(db, invitationsPath),
            where("inviteeId", "==", userId),
            where("status", "==", "pending")
        );

        const unsubscribeInvitations = onSnapshot(qInvitations, (snapshot) => {
            const inviteList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Invitation));
            setInvitations(inviteList);
        }, (error) => {
            console.error("Error fetching invitations:", error);
        });

        return () => {
            unsubscribeProjects();
            unsubscribeMemberProjects();
            unsubscribeExpenses();
            unsubscribeWorkfolders();
            unsubscribeUserProfile();
            unsubscribeTeams();
            unsubscribeInvitations();
        };

    }, [isAuthReady, userId]);

    return { userId, user, userProfile, isAuthReady, projects, expenses, workfolders, teams, invitations, db, auth };
};
