import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface HazmatSummary {
    totalRecords: number;
    results: HazmatSummaryResult[];
}

export interface HazmatSummaryResult extends BaseResource {
    name: string;
    pictograms: string[];
    reworkStep: ReworkStepSummary;
}

export const hazMatSummaryCentredColumnStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
