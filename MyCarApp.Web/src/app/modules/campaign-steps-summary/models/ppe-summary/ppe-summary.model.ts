import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface PPESummary {
    totalRecords: number;
    results: PPESummaryResult[];
}

export interface PPESummaryResult extends BaseResource {
    name: string;
    reworkStep: ReworkStepSummary[];
    pictogram: string;
}

export const ppeSummaryColumnCentredStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
