import { BaseResource } from '@app/core/models/base/base-resource';
import { StepCategory } from '@app/modules/campaign-steps/enums/step/step-category.enum';

export interface Step extends BaseResource {
    id: string;
    order: number;
    campaignId: string;
    title: string;
    stepType: string;
    stepCategory: StepCategory;
    isActive: boolean;
    comments: string;
    cautionsRemarks: string;
    seconds: number;
    isCampaignLocked: boolean;
}

export interface StepUpdate {
    campaignId: string;
    title: string;
    stepType: string;
    isActive: boolean;
    comments: string;
    cautionsRemarks: string;
    seconds: number;
}
