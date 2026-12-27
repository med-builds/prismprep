import { Routes } from '@angular/router';
import { adminGuard } from '@core/guards/admin.guard';

const interviewPage = () =>
  import('@features/interview/pages/interview-shell.page').then(m => m.InterviewShellPage);

export const routes: Routes = [
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('@features/admin/admin.routes').then(m => m.adminRoutes),
  },
  { path: '', pathMatch: 'full', loadComponent: interviewPage },
  { path: 'explore', loadComponent: interviewPage },
  { path: 'practice', loadComponent: interviewPage },
  { path: 'library', loadComponent: interviewPage },
  { path: 'question/:questionId', loadComponent: interviewPage },
  { path: ':categoryId', loadComponent: interviewPage },
  { path: '**', redirectTo: '' },
];
