import { PanelMenuItem } from '@shared/components/panel/models/panel-menu-item.model';

import { PrimeIcons } from 'primeng/api';

export enum CampaignStepsSummaryCategory {
    RiskAnalysisQuality = 'Risk Analysis Quality',
    RiskAnalysisHS = 'Risk Analysis H&S',
    Connectors = 'Connectors',
    PPE = 'PPE',
    HazMat = 'HazMat',
    Parts = 'Parts',
    Tools = 'Tools',
}

export const campaignStepsSummaryOptions: Record<string, PanelMenuItem> = {
    [CampaignStepsSummaryCategory.RiskAnalysisQuality]: {
        icon: PrimeIcons.EXCLAMATION_TRIANGLE,
        label: 'Risk Analysis Quality',
        badge: '',
    },
    [CampaignStepsSummaryCategory.RiskAnalysisHS]: {
        icon: PrimeIcons.HEART,
        label: 'Risk Analysis H&S',
        badge: '',
    },
    [CampaignStepsSummaryCategory.Connectors]: {
        icon: PrimeIcons.LINK,
        label: 'Connectors',
        badge: '',
    },
    [CampaignStepsSummaryCategory.PPE]: {
        icon: PrimeIcons.BOLT,
        label: 'PPE',
        badge: '',
    },
    [CampaignStepsSummaryCategory.HazMat]: {
        icon: PrimeIcons.BOOK,
        label: 'HazMat',
        badge: '',
    },
    [CampaignStepsSummaryCategory.Parts]: {
        icon: PrimeIcons.TABLE,
        label: 'Parts',
        badge: '',
    },
    [CampaignStepsSummaryCategory.Tools]: {
        icon: PrimeIcons.WRENCH,
        label: 'Tools',
        badge: '',
    },
};
