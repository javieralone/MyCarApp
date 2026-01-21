import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { PrimeIcons } from 'primeng/api';

export const stepMenuOptions: MenuItem[] = [
    {
        label: $localize`:@@step.generalInformation:${DEFAULT_TRANSLATION.step.generalInformation}`,
        icon: PrimeIcons.INFO_CIRCLE,
        tabIndex: 0,
    },

    {
        label: $localize`:@@step.subSteps:${DEFAULT_TRANSLATION.step.subSteps}`,
        icon: PrimeIcons.LIST,
        tabIndex: 1,
    },
    {
        label: $localize`:@@step.connections:${DEFAULT_TRANSLATION.step.connections}`,
        icon: PrimeIcons.LINK,
        tabIndex: 2,
    },
    {
        label: $localize`:@@step.tools:${DEFAULT_TRANSLATION.step.tools}`,
        icon: PrimeIcons.WRENCH,
        tabIndex: 3,
    },
    {
        label: $localize`:@@step.parts:${DEFAULT_TRANSLATION.step.parts}`,
        icon: PrimeIcons.TABLE,
        tabIndex: 4,
    },
    {
        label: $localize`:@@step.riskAnalysisHealthAndSafety:${DEFAULT_TRANSLATION.step.riskAnalysisHealthAndSafety}`,
        icon: PrimeIcons.HEART,
        tabIndex: 5,
    },
    {
        label: $localize`:@@step.riskAnalysisQuality:${DEFAULT_TRANSLATION.step.riskAnalysisQuality}`,
        icon: PrimeIcons.CHART_BAR,
        tabIndex: 6,
    },

    {
        label: $localize`:@@step.media:${DEFAULT_TRANSLATION.step.media}`,
        icon: PrimeIcons.FILE_IMPORT,
        tabIndex: 7,
    },
    {
        label: $localize`:@@step.notesEditor:${DEFAULT_TRANSLATION.step.notesEditor}`,
        icon: PrimeIcons.PENCIL,
        tabIndex: 8,
    },
];
