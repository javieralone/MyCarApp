import { Routes } from '@angular/router';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { CAMPAIGN_ROUTES } from '@configs/routes.config';

export const CAMPAIGNS_ROUTES: Routes = [
    {
        path: '',
        redirectTo: CAMPAIGN_ROUTES.generalInformation,
        pathMatch: 'full',
    },
    {
        path: CAMPAIGN_ROUTES.generalInformation,
        data: {
            breadcrumb: $localize`:@@campaign.generalInformation:${DEFAULT_TRANSLATION.campaign.generalInformation}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaigns/components/campaign-editor/campaign-editor.component'
            ).then((c) => c.CampaignEditorComponent),
    },
    {
        path: CAMPAIGN_ROUTES.files,
        data: {
            breadcrumb: $localize`:@@campaign.files:${DEFAULT_TRANSLATION.campaign.files}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaigns/components/campaign-editor/campaign-editor.component'
            ).then((c) => c.CampaignEditorComponent),
    },
    {
        path: CAMPAIGN_ROUTES.steps,
        data: {
            breadcrumb: $localize`:@@navigation.steps:${DEFAULT_TRANSLATION.navigation.steps}`,
        },
        children: [
            {
                path: '',
                loadComponent: () =>
                    import(
                        '@app/modules/campaigns/components/campaign-editor/campaign-editor.component'
                    ).then((c) => c.CampaignEditorComponent),
                pathMatch: 'full',
            },
            {
                path: ':id',
                data: {
                    breadcrumb: ':id',
                    entityType: 'step',
                },
                loadChildren: () =>
                    import(
                        '@app/modules/campaign-steps/routes/campaign-steps.routes'
                    ).then((m) => m.CAMPAIGN_STEPS_ROUTES),
            },
        ],
    },
    {
        path: CAMPAIGN_ROUTES.stepsSummary,
        data: {
            breadcrumb: $localize`:@@campaign.stepsSummary:${DEFAULT_TRANSLATION.campaign.stepsSummary}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaigns/components/campaign-editor/campaign-editor.component'
            ).then((c) => c.CampaignEditorComponent),
    },
];
