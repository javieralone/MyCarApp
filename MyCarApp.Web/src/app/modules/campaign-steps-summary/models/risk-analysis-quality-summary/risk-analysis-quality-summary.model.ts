import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface RiskAnalysisQualitySummary {
    totalRecords: number;
    results: RiskAnalysisQualitySummaryResult[];
}
export interface RiskAnalysisQualitySummaryResult extends BaseResource {
    reworkStep: ReworkStepSummary;
    stepName: string | null;
    category: string;
    subCategory: string;
    details: string;
    ratingBE: number | null;
    prevention: string;
    ratingAF: number | null;
}
export const columnCentredHeaderStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
export const riskAnalysisQualityColumnPPEStyle = {
    backgroundColor: '#f0fdf4',
};
export const riskAnalysisQualityColumnHazMatsStyle = {
    backgroundColor: '#fef2f2',
};
export const riskAnalysisQualityColumnRatingBEStyle = {
    backgroundColor: '#fef2f2',
    // eslint-disable-next-line
    'text-align': 'center',
};
export const riskAnalysisQualityColumnRatingAFStyle = {
    backgroundColor: '#f0fdf4',
    // eslint-disable-next-line
    'text-align': 'center',
};
export const riskAnalysisQualityColumnCategoryStyle = {
    // eslint-disable-next-line
    'font-weight': 'bold',
};
export const riskAnalysisQualityColumnCentredStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
