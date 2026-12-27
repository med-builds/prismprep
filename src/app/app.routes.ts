import { Routes } from '@angular/router';
import { adminGuard } from '@core/guards/admin.guard';
import { InterviewShellPage } from '@features/interview/pages/interview-shell.page';

export const routes: Routes = [
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('@features/admin/admin.routes').then(m => m.adminRoutes),
  },
  { path: '', pathMatch: 'full', component: InterviewShellPage },
  { path: 'question/:questionId', component: InterviewShellPage },
  { path: ':categoryId', component: InterviewShellPage },
  { path: '**', redirectTo: '' },
];
