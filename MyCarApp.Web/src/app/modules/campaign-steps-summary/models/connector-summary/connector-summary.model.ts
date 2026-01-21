import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface ConnectorSummary {
    totalRecords: number;
    results: ConnectorSummaryResult[];
}

export interface ConnectorSummaryResult extends BaseResource {
    reworkStep: ReworkStepSummary;
    element: string | null;
    count: number | null;
    type: string | null;
    torque: number | null;
    isReplacement: boolean | null;
    dimension: string | null;
    toolType: string | null;
}

export const connectorsSummaryColumnCentredStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
export const connectorsSummaryElementColumnStyle = {
    // eslint-disable-next-line
    'font-weight': 'bold',
};
