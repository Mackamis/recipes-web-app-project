import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Browse } from './pages/browse/browse';
import { Login } from './pages/login/login';
import { Profile } from './pages/profile/profile';
import { RegisterComponent } from './pages/register/register.component';
import { EditProfile } from './pages/edit-profile/edit-profile';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin/admin.guard';
import { AdminCatalog } from './pages/admin-catalog/admin-catalog';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'browse', component: Browse },
    { path: 'register', component: RegisterComponent },
    { path: 'login', component: Login },
    { path: 'profile/edit', component: EditProfile, canActivate: [authGuard] },
    { path: 'profile', component: Profile, canActivate: [authGuard] },
    { path: 'admin/catalog', component: AdminCatalog, canActivate: [authGuard, adminGuard] },
];