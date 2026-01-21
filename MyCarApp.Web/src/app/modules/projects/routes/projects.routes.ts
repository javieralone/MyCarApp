import { Routes } from '@angular/router';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

export const PROJECTS_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () =>
            import(
                '@app/modules/projects/components/project-collection/project-collection.component'
            ).then((c) => c.ProjectCollectionComponent),
        pathMatch: 'full',
    },
    {
        path: ':id',
        data: {
            breadcrumb: ':id',
            entityType: 'project',
        },
        children: [
            {
                path: '',
                redirectTo: 'campaigns',
                pathMatch: 'full',
            },
            {
                path: 'campaigns',
                data: {
                    breadcrumb: $localize`:@@navigation.campaigns:${DEFAULT_TRANSLATION.navigation.campaigns}`,
                },
                children: [
                    {
                        path: '',
                        loadComponent: () =>
                            import(
                                '@app/modules/projects/components/project-campaigns/project-campaigns.component'
                            ).then((c) => c.ProjectCampaignsComponent),
                        pathMatch: 'full',
                    },
                    {
                        path: ':id',
                        data: {
                            breadcrumb: ':id',
                            entityType: 'campaign',
                        },
                        loadChildren: () =>
                            import(
                                '@app/modules/campaigns/routes/campaigns.routes'
                            ).then((m) => m.CAMPAIGNS_ROUTES),
                    },
                ],
            },
        ],
    },
];
