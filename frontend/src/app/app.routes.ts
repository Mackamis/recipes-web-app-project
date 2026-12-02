import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { RegisterComponent } from './register/register.component';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'browse', component: Browse },
    { path: 'register', component: RegisterComponent },
    { path: 'login', component: Login },
];