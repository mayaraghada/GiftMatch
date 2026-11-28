import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Login } from './components/login/login';
import { Admin } from './components/admin/admin';
import { authGuard } from './guards/auth-guard';
import { AllGifts } from './components/all-gifts/all-gifts';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'cadeaux', component: AllGifts },
  { path: 'admin', component: Admin, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];