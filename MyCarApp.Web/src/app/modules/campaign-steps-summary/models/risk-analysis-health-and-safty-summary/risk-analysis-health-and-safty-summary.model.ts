import { BaseResource } from '@app/core/models/base/base-resource';
import { ReworkStepSummary } from '@modules/campaign-steps-summary/models/rework-step-summary.model';

export interface RiskAnalysisHealthAndSafetySummary {
    totalRecords: number;
    results: RiskAnalysisHealthAndSafetySummaryResult[];
}
export interface RiskAnalysisHealthAndSafetySummaryResult extends BaseResource {
    reworkStep: ReworkStepSummary;
    stepName: string | null;
    category: string;
    subCategory: string;
    hazMats: string[];
    details: string;
    ratingBE: number | null;
    ppEs: string[];
    prevention: string;
    ratingAF: number | null;
}

export const riskAnalysisHSColumnCentredHeaderStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
export const riskAnalysisHSColumnCentredStyle = {
    // eslint-disable-next-line
    'text-align': 'center',
};
export const riskAnalysisHSColumnPPEStyle = {
    backgroundColor: '#f0fdf4',
};
export const riskAnalysisHSColumnHazMatsStyle = {
    backgroundColor: '#fef2f2',
};
export const riskAnalysisHSColumnCategoryStyle = {
    // eslint-disable-next-line
    'font-weight': 'bold',
};
export const riskAnalysisHSColumnRatingBEStyle = {
    backgroundColor: '#fef2f2',
    // eslint-disable-next-line
    'text-align': 'center',
};
export const riskAnalysisHSColumnRatingAFStyle = {
    backgroundColor: '#f0fdf4',
    // eslint-disable-next-line
    'text-align': 'center',
};
