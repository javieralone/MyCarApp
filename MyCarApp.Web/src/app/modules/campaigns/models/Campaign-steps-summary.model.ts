import { ConnectorSummary } from '@app/modules/campaign-steps-summary/models/connector-summary/connector-summary.model';
import { HazmatSummary } from '@app/modules/campaign-steps-summary/models/hazmat-summary/hazmat-summary.model';
import { PartsSummary } from '@app/modules/campaign-steps-summary/models/part-summary/part-summary.model';
import { PPESummary } from '@app/modules/campaign-steps-summary/models/ppe-summary/ppe-summary.model';
import { RiskAnalysisHealthAndSafetySummary } from '@app/modules/campaign-steps-summary/models/risk-analysis-health-and-safty-summary/risk-analysis-health-and-safty-summary.model';
import { RiskAnalysisQualitySummary } from '@app/modules/campaign-steps-summary/models/risk-analysis-quality-summary/risk-analysis-quality-summary.model';
import { ToolsSummary } from '@app/modules/campaign-steps-summary/models/tool-summary/tool-summary.model';

export interface CampaignStepsSummary {
    ppes: PPESummary;
    riskAnalysisHS: RiskAnalysisHealthAndSafetySummary;
    riskAnalysisQualities: RiskAnalysisQualitySummary;
    connectors: ConnectorSummary;
    hazMats: HazmatSummary;
    spareParts: PartsSummary;
    tools: ToolsSummary;
}
