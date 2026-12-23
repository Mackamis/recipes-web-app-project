import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Browse } from './pages/browse/browse';
import { Login } from './pages/login/login';
import { Profile } from './pages/profile/profile';
import { RegisterComponent } from './pages/register/register.component';
import { EditProfile } from './pages/edit-profile/edit-profile';
import { RecipeView } from './pages/recipe-view/recipe-view';
import { AddRecipe } from './pages/add-recipe/add-recipe';
import { recipeOwnerGuard } from './recipe-owner.guard';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin/admin.guard';
import { AdminLayout } from './admin/admin-layout';
import { AdminCatalog } from './pages/admin-catalog/admin-catalog';
import { Notifications } from './pages/notifications/notifications';
import { MyReports } from './pages/my-reports/my-reports';

import { CategoryProposals } from './pages/category-proposals/category-proposals';

export const routes: Routes = [
    { path: 'category-proposals', component: CategoryProposals, canActivate: [authGuard] },
    { path: '', component: Home },
    { path: 'browse', component: Browse },
    { path: 'register', component: RegisterComponent },
    { path: 'login', component: Login },
    { path: 'profile/edit', component: EditProfile, canActivate: [authGuard] },
    { path: 'notifications', component: Notifications, canActivate: [authGuard] },
    { path: 'reports', component: MyReports, canActivate: [authGuard] },
    { path: 'recipes/new', component: AddRecipe, canActivate: [authGuard] },
    { path: 'recipes/:id', component: RecipeView },
    { path: 'recipes/:id/edit', component: AddRecipe, canActivate: [recipeOwnerGuard] },
    { path: 'profile', component: Profile, canActivate: [authGuard] },
    {
        path: 'admin',
        component: AdminLayout,
        canActivateChild: [authGuard, adminGuard],
        children: [
            { path: '', pathMatch: 'full', redirectTo: 'catalog' },
            { path: 'catalog', component: AdminCatalog },
            {
                path: 'reports',
                loadComponent: () => import('./pages/admin-reports/admin-reports').then(m => m.AdminReports),
            },
        ],
    },
];
