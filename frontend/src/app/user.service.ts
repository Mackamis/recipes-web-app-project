import { Injectable, signal } from '@angular/core';

export interface User {
    username: string;
    email: string;
    phone: string;
    region: string;
    bio: string;
    password: string;
}

export type LoggedInUser = Omit<User, 'password'>;

const CURRENT_USER_KEY = 'currentUser';

@Injectable({ providedIn: 'root' })
export class UserService {
    users: User[] = [];

    readonly currentUser = signal<LoggedInUser | null>(this.loadCurrentUser());

    register(user: User): string | null {
        if (this.users.some(u => u.username === user.username)) {
        return 'Username is taken.';
        }
        this.users.push(user);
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