import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface ToolsSummary {
    totalRecords: number;
    results: ToolsSummaryResult[];
}

export interface ToolsSummaryResult extends BaseResource {
    tool: string;
    value: number;
    unit: string;
    reworkStep: ReworkStepSummary[];
}

export const toolSummaryColumnRightHeaderStyle = {
    // eslint-disable-next-line
    'text-align': 'right',
};
export const toolSummaryColumnStyle = {
    // eslint-disable-next-line
    'font-weight': 'bold',
};
export const toolSummaryValueColumnStyle = {
    // eslint-disable-next-line
    'text-align': 'right',
};
