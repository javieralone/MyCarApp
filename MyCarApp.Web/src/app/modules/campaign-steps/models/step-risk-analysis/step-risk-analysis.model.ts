import { BaseResource } from '@app/core/models/base/base-resource';
import { RiskImpact } from '@app/modules/campaign-steps/enums/step-risk-analysis/risk-impact.enum';
import { RiskProbability } from '@app/modules/campaign-steps/enums/step-risk-analysis/risk-probability.enum';
import { RiskAnalysisCategory } from '@app/modules/campaign-steps/models/step-risk-analysis/risk-tech-categories.model';

export interface StepRiskAnalysis extends BaseResource {
    id: string;
    stepId: string;
    category: RiskAnalysisCategory;
    subCategory: RiskAnalysisCategory;
    details: string;
    impactBE: RiskImpact;
    probabilityBE: RiskProbability;
    ratingBE: number;
    prevention: string;
    impactAF: RiskImpact;
    probabilityAF: RiskProbability;
    ratingAF: number;
    rating: string;
}
export interface StepRiskAnalysisUpdate {
    stepId: string;
    categoryId: string;
    subCategoryId: string;
    details: string;
    impactBE: RiskImpact;
    probabilityBE: RiskProbability;
    ratingBE: number;
    prevention: string;
    impactAF: RiskImpact;
    probabilityAF: RiskProbability;
    ratingAF: number;
    rating: string;
}

export interface StepRiskAnalysisQuality extends StepRiskAnalysis {}
export interface StepRiskAnalysisQualityUpdate extends StepRiskAnalysisUpdate {}
export interface StepRiskAnalysisHealthAndSafety extends StepRiskAnalysis {
    hazardousMaterials: HazardousMaterial[];
    personalProtectiveEquipments: PersonalProtectiveEquipment[];
}
export interface StepRiskAnalysisHealthAndSafetyUpdate
    extends StepRiskAnalysisUpdate {
    hazardousMaterials: HazardousMaterial[];
    personalProtectiveEquipments: string[];
}

export interface PersonalProtectiveEquipment {
    id: number;
    title: string;
}

export interface HazardousMaterial {
    id: string;
    name: string;
    types: string[];
}
