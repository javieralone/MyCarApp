import { Routes } from '@angular/router';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { STEP_ROUTES } from '@configs/routes.config';

export const CAMPAIGN_STEPS_ROUTES: Routes = [
    {
        path: '',
        redirectTo: STEP_ROUTES.generalInformation,
        pathMatch: 'full',
    },
    {
        path: STEP_ROUTES.generalInformation,
        data: {
            breadcrumb: $localize`:@@step.generalInformation:${DEFAULT_TRANSLATION.step.generalInformation}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.substeps,
        data: {
            breadcrumb: $localize`:@@step.subSteps:${DEFAULT_TRANSLATION.step.subSteps}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.connections,
        data: {
            breadcrumb: $localize`:@@step.connections:${DEFAULT_TRANSLATION.step.connections}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.tools,
        data: {
            breadcrumb: $localize`:@@step.tools:${DEFAULT_TRANSLATION.step.tools}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.parts,
        data: {
            breadcrumb: $localize`:@@step.parts:${DEFAULT_TRANSLATION.step.parts}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.riskAnalysisHs,
        data: {
            breadcrumb: $localize`:@@step.riskAnalysisHealthAndSafety:${DEFAULT_TRANSLATION.step.riskAnalysisHealthAndSafety}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.riskAnalysisQuality,
        data: {
            breadcrumb: $localize`:@@step.riskAnalysisQuality:${DEFAULT_TRANSLATION.step.riskAnalysisQuality}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.media,
        data: {
            breadcrumb: $localize`:@@step.media:${DEFAULT_TRANSLATION.step.media}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
    {
        path: STEP_ROUTES.notes,
        data: {
            breadcrumb: $localize`:@@step.notes:${DEFAULT_TRANSLATION.step.notes}`,
        },
        loadComponent: () =>
            import(
                '@app/modules/campaign-steps/components/steps/step-editor/step-editor.component'
            ).then((c) => c.StepEditorComponent),
    },
];
