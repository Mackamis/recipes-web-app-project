import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Browse } from './pages/browse/browse';
import { Login } from './pages/login/login';
import { Profile } from './pages/profile/profile';
import { RegisterComponent } from './pages/register/register.component';
import { authGuard } from './auth.guard';
import { EditProfile } from './pages/edit-profile/edit-profile';
import { RecipeView } from './pages/recipe-view/recipe-view';
import { AddRecipe } from './pages/add-recipe/add-recipe';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'browse', component: Browse },
    { path: 'register', component: RegisterComponent },
    { path: 'login', component: Login },
    { path: 'profile', component: Profile, canActivate: [authGuard] },
    { path: 'profile/edit', component: EditProfile, canActivate: [authGuard] },
    { path: 'recipes/new', component: AddRecipe, canActivate: [authGuard] },
    { path: 'recipes/:id', component: RecipeView },
];