import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PanelComponent } from '@app/shared/components/panel/components/panel.component';
import { StepPpeSummaryComponent } from '@app/modules/campaign-steps-summary/components/step-ppe-summary/step-ppe-summary.component';
import { StepRiskAnalysisQualitySummaryComponent } from '@app/modules/campaign-steps-summary/components/step-risk-analysis-quality-summary/step-risk-analysis-quality-summary.component';
import { StepRiskAnalysisHealthAndSafetySummaryComponent } from '@app/modules/campaign-steps-summary/components/step-risk-analysis-health-and-safety-summary/step-risk-analysis-health-and-safety-summary.component';
import { CampaignService } from '@modules/campaigns/services/campaign.service';
import { CampaignStepsSummary } from '@modules/campaigns/models/Campaign-steps-summary.model';
import { PanelMenuItem } from '@app/shared/components/panel/models/panel-menu-item.model';
import { StepConnectorsSummaryComponent } from '@app/modules/campaign-steps-summary/components/step-connectors-summary/step-connectors-summary.component';
import { StepHazMatSummaryComponent } from '@app/modules/campaign-steps-summary/components/step-hazmat-summary/step-hazmat-summary.component';
import { StepPartsSummaryComponent } from '@app/modules/campaign-steps-summary/components/step-parts-summary/step-parts-summary.component';
import {
    CampaignStepsSummaryCategory,
    campaignStepsSummaryOptions,
} from '@modules/campaigns/enums/campaign-steps-summary.enum';
import { StepToolsSummaryComponent } from '@app/modules/campaign-steps-summary/components/step-tools-summary/step-tools-summary.component';

@Component({
    selector: 'rework-campaign-steps-summary',
    standalone: true,
    imports: [
        CommonModule,
        PanelComponent,
        StepPpeSummaryComponent,
        StepRiskAnalysisQualitySummaryComponent,
        StepRiskAnalysisHealthAndSafetySummaryComponent,
        StepConnectorsSummaryComponent,
        StepHazMatSummaryComponent,
        StepPartsSummaryComponent,
        StepToolsSummaryComponent,
    ],
    templateUrl: './campaign-steps-summary.component.html',
    styleUrl: './campaign-steps-summary.component.scss',
})
export class CampaignStepsSummaryComponent {
    campaignStepsSummary: CampaignStepsSummary | undefined;
    campaignStepsSummaryOptions: Record<string, PanelMenuItem> =
        campaignStepsSummaryOptions;
    campaignStepsSummaryCategory = CampaignStepsSummaryCategory;

    constructor(private campaignService: CampaignService) {
        this.getCategories();
    }
    getCategories() {
        this.campaignService
            .getSummaryCollections()
            .subscribe((response: CampaignStepsSummary) => {
                this.campaignStepsSummary = response;
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.RiskAnalysisQuality
                ].badge = this.mapBadgeValue(
                    response.riskAnalysisQualities?.totalRecords,
                );
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.RiskAnalysisHS
                ].badge = this.mapBadgeValue(
                    response.riskAnalysisHS?.totalRecords,
                );
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.Connectors
                ].badge = this.mapBadgeValue(response.connectors?.totalRecords);
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.PPE
                ].badge = this.mapBadgeValue(response.ppes?.totalRecords);
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.HazMat
                ].badge = this.mapBadgeValue(response.hazMats?.totalRecords);
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.Parts
                ].badge = this.mapBadgeValue(response.spareParts?.totalRecords);
                this.campaignStepsSummaryOptions[
                    CampaignStepsSummaryCategory.Tools
                ].badge = this.mapBadgeValue(response.tools?.totalRecords);
            });
    }
    mapBadgeValue(value: number): string {
        return `${value ?? 0} Items`;
    }
}
