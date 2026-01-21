import { NgModule } from '@angular/core';
import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { AccessDeniedComponent } from '@modules/access-denied/access-denied.component';
import { LayoutComponent } from '@core/components/layout/layout.component';
import { AuthGuard } from '@app/core/guards/auth/auth.guard';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

const routerOptions: ExtraOptions = {
    anchorScrolling: 'enabled',
};

const routes: Routes = [
    {
        path: '',
        component: LayoutComponent,
        canActivate: [AuthGuard],
        children: [
            { path: '', redirectTo: '/projects', pathMatch: 'full' },
            {
                path: 'projects',
                canActivate: [AuthGuard],
                data: {
                    title: 'Projects',
                    breadcrumb: $localize`:@@navigation.projects:${DEFAULT_TRANSLATION.navigation.projects}`,
                },
                loadChildren: () =>
                    import('@app/modules/projects/routes/projects.routes').then(
                        (m) => m.PROJECTS_ROUTES,
                    ),
            },
            {
                path: 'administration',
                data: {
                    breadcrumb: 'Administration',
                },
                canActivate: [AuthGuard],
                loadChildren: () =>
                    import(
                        '@app/modules/administration/routes/administration.routes'
                    ).then((m) => m.ADMINISTRATION_ROUTES),
            },
        ],
    },
    {
        path: 'access-denied',
        component: AccessDeniedComponent,
    },
    {
        path: '**',
        data: {
            title: '404 - Page Not Found',
            breadcrumb: '404 - Page Not Found',
        },
        loadComponent: () =>
            import('@app/modules/page-not-found/page-not-found.component').then(
                (c) => c.PageNotfoundComponent,
            ),
    },
];

@NgModule({
    imports: [RouterModule.forRoot(routes, routerOptions)],
    exports: [RouterModule],
})
export class AppRoutingModule {}
