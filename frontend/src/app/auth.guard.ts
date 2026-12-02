import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from './user.service';

// not logged in user is directed to login page
export const authGuard: CanActivateFn = () => {
    const userService = inject(UserService);
    const router = inject(Router);
    return userService.currentUser() ? true : router.createUrlTree(['/login']);
};