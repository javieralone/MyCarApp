import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface PartsSummary {
    totalRecords: number;
    results: PartSummaryResult[];
}

export interface PartSummaryResult extends BaseResource {
    name: string;
    reworkStep: ReworkStepSummary;
    number: string | null;
    count: string | null;
}
