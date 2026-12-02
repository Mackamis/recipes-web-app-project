import { Injectable, signal } from '@angular/core';

export type DietaryPreference =
    | 'NO_RESTRICTIONS'
    | 'VEGETARIAN'
    | 'VEGAN'
    | 'PESCATARIAN'
    | 'GLUTEN_FREE'
    | 'LACTOSE_FREE';

// for dropdown menu
export const DIETARY_PREFERENCES: { value: DietaryPreference; label: string }[] = [
    { value: 'NO_RESTRICTIONS', label: 'No restrictions' },
    { value: 'VEGETARIAN', label: 'Vegetarian' },
    { value: 'VEGAN', label: 'Vegan' },
    { value: 'PESCATARIAN', label: 'Pescatarian' },
    { value: 'GLUTEN_FREE', label: 'Gluten free' },
    { value: 'LACTOSE_FREE', label: 'Lactose free' },
];

export type UserRole = 'USER' | 'ADMIN';

export interface User {
    fullName: string;
    username: string;
    email: string;
    phone: string;
    region: string;
    dietaryPreference: DietaryPreference;
    bio: string;
    profileImage: string | null;
    memberSince: string;
    password: string;
    role?: UserRole;
}

export type NewUser = Omit<User, 'memberSince' | 'role'>;
export type LoggedInUser = Omit<User, 'password'>;
export type ProfileUpdate = Pick<User, 'region' | 'bio' | 'profileImage'>;
const CURRENT_USER_KEY = 'currentUser';
const USERS_KEY = 'users';  // mock user database

@Injectable({ providedIn: 'root' })
export class UserService {
    // mock user database
    private users: User[] = this.loadUsers();

    constructor() {
        let changed = false;
        this.users = this.users.map(user => {
            if (user.role) return user;
            changed = true;
            return { ...user, role: 'USER' as const };
        });

        // A predefined administrator account is available for the frontend demo
        if (!this.users.some(user => user.role === 'ADMIN')) {
            this.users.push({
                fullName: 'Recipe Administrator',
                username: 'recipes-admin',
                email: 'admin@recipes.local',
                phone: '',
                region: 'Global',
                dietaryPreference: 'NO_RESTRICTIONS',
                bio: '',
                profileImage: null,
                memberSince: '2026-12-02T00:00:00.000Z',
                password: 'Admin123!',
                role: 'ADMIN',
            });
            changed = true;
        }

        if (changed) this.saveUsers();
    }

    readonly currentUser = signal<LoggedInUser | null>(this.loadCurrentUser());
    register(user: NewUser): string | null {
        if (this.users.some(u => u.username === user.username)) {
            return 'Username is taken.';
        }
        if (this.users.some(u => u.email.toLowerCase() === user.email.toLowerCase())) {
            return 'Email is already registered.';
        }

        this.users.push({ ...user, memberSince: new Date().toISOString(), role: 'USER' });
        this.saveUsers();
        return null;
    }

    login(identifier: string, password: string): string | null {
        const value = identifier.trim();
        const user = this.users.find(
            u =>
                (u.username === value || u.email.toLowerCase() === value.toLowerCase()) &&
                u.password === password,
        );

        if (!user) {
            return 'Wrong username/email or password.';
        }

        const { password: _password, ...publicUser } = user.role ? user : { ...user, role: 'USER' as const };
        try {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
        } catch {
        }
        this.currentUser.set(publicUser);
        return null;
    }

    logout(): void {
        localStorage.removeItem(CURRENT_USER_KEY);
        this.currentUser.set(null);
    }

    updateProfile(changes: ProfileUpdate): string | null {
        const current = this.currentUser();
        if (!current) {
            return 'You are not logged in.';
        }

        const index = this.users.findIndex(u => u.username === current.username);
        if (index === -1) {
            return 'User not found.';
        }
        
        const updated: User = { ...this.users[index], ...changes };
        this.users = this.users.map((u, i) => (i === index ? updated : u));
        this.saveUsers();
        const { password: _password, ...publicUser } = updated;
        try {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
        } catch {
            console.warn('Could not save current user to localStorage.');
        }
        this.currentUser.set(publicUser);
        return null;
    }

    private saveUsers(): void {
        try {
            localStorage.setItem(USERS_KEY, JSON.stringify(this.users));
        } catch {
            console.warn('Could not save users to localStorage (storage may be full).');
        }
    }

    private loadUsers(): User[] {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            return raw ? (JSON.parse(raw) as User[]) : [];
        } catch {
            return [];
        }
    }

    private loadCurrentUser(): LoggedInUser | null {
        try {
            const raw = localStorage.getItem(CURRENT_USER_KEY);
            if (!raw) return null;
            const user = JSON.parse(raw) as LoggedInUser;
            return { ...user, role: user.role ?? 'USER' };
        } catch {
            return null;
        }
    }
}