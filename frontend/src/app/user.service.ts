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
}

export type NewUser = Omit<User, 'memberSince'>;
export type LoggedInUser = Omit<User, 'password'>;
const CURRENT_USER_KEY = 'currentUser';

@Injectable({ providedIn: 'root' })
export class UserService {
    // mock user database
    users: User[] = [];

    readonly currentUser = signal<LoggedInUser | null>(this.loadCurrentUser());

    register(user: NewUser): string | null {
        if (this.users.some(u => u.username === user.username)) {
            return 'Username is taken.';
        }
        if (this.users.some(u => u.email.toLowerCase() === user.email.toLowerCase())) {
            return 'Email is already registered.';
        }

        this.users.push({ ...user, memberSince: new Date().toISOString() });
        console.log('Users:', this.users);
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

        const { password: _password, ...publicUser } = user;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
        this.currentUser.set(publicUser);
        return null;
    }

    logout(): void {
        localStorage.removeItem(CURRENT_USER_KEY);
        this.currentUser.set(null);
    }

    private loadCurrentUser(): LoggedInUser | null {
        try {
            const raw = localStorage.getItem(CURRENT_USER_KEY);
            return raw ? (JSON.parse(raw) as LoggedInUser) : null;
        } catch {
            return null;
        }
    }
}