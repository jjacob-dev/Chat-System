import { Routes } from '@angular/router';
import { Login } from './components/login/login.component';
import { Chat } from './components/chat/chat.component';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'chat', component: Chat },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
];
