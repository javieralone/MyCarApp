import { ISelectItem } from '@app/shared/components/table/models/table';

export enum CampaignType {
    Particular = 'Particular',
    Individual = 'Individual',
    BodyPaint = 'BodyPaint',
    Inspection = 'Inspection',
}

export const campaignTypeOptions: Array<ISelectItem> = [
    {
        label: CampaignType.Particular,
        value: CampaignType.Particular,
    },
    {
        label: CampaignType.Individual,
        value: CampaignType.Individual,
    },
    {
        label: CampaignType.BodyPaint,
        value: CampaignType.BodyPaint,
    },
    {
        label: CampaignType.Inspection,
        value: CampaignType.Inspection,
    },
];
