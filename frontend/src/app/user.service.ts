import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, switchMap, tap, throwError } from 'rxjs';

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

// odgovor bekenda na POST /auth/login
interface UserTokenState {
    accessToken: string;
    expiresIn: number; // trajanje tokena u milisekundama
}

// adresa Spring Boot bekenda
const API_URL = 'http://localhost:8080';

// ključevi pod kojima u localStorage čuvamo podatke o sesiji
const CURRENT_USER_KEY = 'currentUser';
const TOKEN_KEY = 'accessToken';
const TOKEN_EXPIRES_AT_KEY = 'accessTokenExpiresAt';

@Injectable({ providedIn: 'root' })
export class UserService {
    private http = inject(HttpClient);
    readonly currentUser = signal<LoggedInUser | null>(this.loadCurrentUser());

    register(user: NewUser): Observable<LoggedInUser> {
        return this.http.post<LoggedInUser>(`${API_URL}/auth/signup`, user);
    }

    login(identifier: string, password: string): Observable<LoggedInUser> {
        return this.http
            .post<UserTokenState>(`${API_URL}/auth/login`, {
                username: identifier.trim(),
                password,
            })
            .pipe(
                tap(response => this.saveToken(response)),
                switchMap(() => this.http.get<LoggedInUser>(`${API_URL}/api/whoami`)), // salje sledeci token kada stigne zahtev
                tap(user => this.setCurrentUser(user)),
                catchError(err => {
                    this.clearSession();
                    return throwError(() => err);
                }),
            );
    }

    logout(): void {
        this.clearSession();
    }

    // Vraća JWT token ako postoji i nije istekao, inače null
    getToken(): string | null {
        const token = localStorage.getItem(TOKEN_KEY);
        const expiresAt = Number(localStorage.getItem(TOKEN_EXPIRES_AT_KEY));

        if (!token || !expiresAt || Date.now() >= expiresAt) {
            return null;
        }
        return token;
    }

    updateProfile(changes: ProfileUpdate): Observable<LoggedInUser> {
        return this.http
            .put<LoggedInUser>(`${API_URL}/api/profile`, changes)
            .pipe(tap(user => this.setCurrentUser(user)));
    }

    refreshCurrentUser(): Observable<LoggedInUser> {
        return this.http
            .get<LoggedInUser>(`${API_URL}/api/whoami`)
            .pipe(tap(user => this.setCurrentUser(user)));
    }

    getErrorMessage(err: unknown, fallback: string): string {
        if (err instanceof HttpErrorResponse) {
            // status 0 = zahtev nije ni stigao do servera
            if (err.status === 0) {
                return 'Server is not reachable. Is the backend running?';
            }
            if (typeof err.error?.message === 'string') {
                return err.error.message;
            }
        }
        return fallback;
    }

    private saveToken(response: UserTokenState): void {
        localStorage.setItem(TOKEN_KEY, response.accessToken);
        localStorage.setItem(TOKEN_EXPIRES_AT_KEY, String(Date.now() + response.expiresIn));
    }

    // upisuje korisnika i u signal i u localStorage (da prezivi osvežavanje stranice)
    private setCurrentUser(user: LoggedInUser): void {
        try {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        } catch {
            console.warn('Could not save current user to localStorage (storage may be full).');
        }
        this.currentUser.set(user);
    }

    private clearSession(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(TOKEN_EXPIRES_AT_KEY);
        localStorage.removeItem(CURRENT_USER_KEY);
        this.currentUser.set(null);
    }

    private loadCurrentUser(): LoggedInUser | null {
        try {
            if (!this.getToken()) {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(TOKEN_EXPIRES_AT_KEY);
                localStorage.removeItem(CURRENT_USER_KEY);
                return null;
            }
            const raw = localStorage.getItem(CURRENT_USER_KEY);
            if (!raw) return null;
            const user = JSON.parse(raw) as LoggedInUser;
            return { ...user, role: user.role ?? 'USER' };
        } catch {
            return null;
        }
    }
}