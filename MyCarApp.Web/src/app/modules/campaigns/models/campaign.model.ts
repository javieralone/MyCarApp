import { BaseResource } from '@app/core/models/base/base-resource';
import { CampaignStatus } from '@app/modules/campaigns/enums/campaign-status.enum';
import { CampaignType } from '@app/modules/campaigns/enums/compaign-type.enum';

export interface Campaign extends BaseResource {
    id: string;
    profitCenterName: string;
    customerName: string;
    workplaceName: string;
    projectId: string;
    projectNumber: number;
    projectTitle: string;
    number: number;
    numberCustomer?: string;
    title: string;
    status: CampaignStatus;
    type: CampaignType;
    remarks?: string;
    vinShorting?: VinShorting;
    isLocked: boolean;
    version: number;
}

export interface CampaignUpdate {
    projectId: string;
    numberCustomer?: string;
    title: string;
    type: CampaignType;
    remarks?: string;
    vinShorting?: VinShorting;
}

export interface VinShorting {
    vinExample?: string;
    scanStart?: number;
    scanLength?: number;
    displayStart?: number;
    displayLength?: number;
    upperFunction?: boolean;
}
