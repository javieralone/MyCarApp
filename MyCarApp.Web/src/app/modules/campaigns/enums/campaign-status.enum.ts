import { TagSeverity } from '@app/shared/models/tag-severity/tag-severity';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

export enum CampaignStatus {
    Confirmed = 'Confirmed',
    Rejected = 'Rejected',
    Active = 'Active',
    InRevision = 'InRevision',
    Closed = 'Closed',
}

export const campaignStatusTagValues: Record<string, string> = {
    [CampaignStatus.Confirmed]: $localize`:@@campaigns.confirmed:${DEFAULT_TRANSLATION.campaign.confirmed}`,
    [CampaignStatus.Rejected]: $localize`:@@campaigns.rejected:${DEFAULT_TRANSLATION.campaign.rejected}`,
    [CampaignStatus.Active]: $localize`:@@campaigns.active:${DEFAULT_TRANSLATION.campaign.active}`,
    [CampaignStatus.InRevision]: $localize`:@@campaigns.inRevision:${DEFAULT_TRANSLATION.campaign.inRevision}`,
    [CampaignStatus.Closed]: $localize`:@@campaigns.closed:${DEFAULT_TRANSLATION.campaign.closed}`,
};
export const campaignStatusTags: Record<string, TagSeverity> = {
    [CampaignStatus.Confirmed]: 'secondary',
    [CampaignStatus.Rejected]: 'danger',
    [CampaignStatus.Active]: 'success',
    [CampaignStatus.InRevision]: 'warning',
    [CampaignStatus.Closed]: 'info',
};
