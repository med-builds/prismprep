import { Routes, type UrlMatcher, type UrlMatchResult } from '@angular/router';
import { adminGuard } from '@core/guards/admin.guard';

// The study list and its Deep Dive are one workspace. A shared route keeps
// the component, section selection and scroll container alive during navigation.
export const studyMatcher: UrlMatcher = (segments): UrlMatchResult | null => {
  if (segments[0]?.path === 'en') return null;
  if (segments.length === 1) {
    return { consumed: segments, posParams: { categoryId: segments[0]! } };
  }
  if ((segments.length === 2 || segments.length === 3) && segments[0]!.path === 'question') {
    return {
      consumed: segments,
      posParams: segments.length === 3
        ? { questionId: segments[1]!, questionSlug: segments[2]! }
        : { questionId: segments[1]! },
    };
  }
  return null;
};

export const enStudyMatcher: UrlMatcher = (segments): UrlMatchResult | null => {
  if (segments[0]?.path !== 'en') return null;
  const rest = segments.slice(1);
  if (rest.length === 1 && rest[0]!.path !== 'about') {
    return { consumed: segments, posParams: { categoryId: rest[0]! } };
  }
  if ((rest.length === 2 || rest.length === 3) && rest[0]!.path === 'question') {
    return {
      consumed: segments,
      posParams: rest.length === 3
        ? { questionId: rest[1]!, questionSlug: rest[2]! }
        : { questionId: rest[1]! },
    };
  }
  return null;
};

export const routes: Routes = [
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('@features/admin/admin.routes').then(m => m.adminRoutes),
  },
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('@features/interview/pages/home.page').then(m => m.HomePage),
  },
  {
    path: 'a-propos',
    loadComponent: () => import('@features/interview/pages/about.page').then(m => m.AboutPage),
  },
  {
    path: 'en',
    pathMatch: 'full',
    loadComponent: () => import('@features/interview/pages/home.page').then(m => m.HomePage),
    data: { locale: 'en' },
  },
  {
    path: 'en/about',
    loadComponent: () => import('@features/interview/pages/about.page').then(m => m.AboutPage),
    data: { locale: 'en' },
  },
  {
    matcher: enStudyMatcher,
    loadComponent: () => import('@features/interview/pages/interview-shell.page').then(m => m.InterviewShellPage),
    data: { locale: 'en' },
  },
  {
    matcher: studyMatcher,
    loadComponent: () => import('@features/interview/pages/interview-shell.page').then(m => m.InterviewShellPage),
  },
  { path: '**', loadComponent: () => import('@core/components/not-found/not-found.page').then(m => m.NotFoundPage) },
];
