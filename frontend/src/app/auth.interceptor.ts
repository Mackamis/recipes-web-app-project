import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { UserService } from './user.service';
// fja kroz koju prolazi svaki zahtev poslat preko httpclient-a
// ako je korisnik ulogovan, zahtevu dodajemo header Authorization: Bearer <JWT token>
// zahtevi ka /auth/ ne dobijaju token jer su javni
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const userService = inject(UserService);
    const token = userService.getToken();

    if (!token || req.url.includes('/auth/')) {
        return next(req);
    }

    // zahtevi su nepromenljivi, pa pravimo kopiju sa dodatim headerom
    const authReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
    });
    return next(authReq);
};