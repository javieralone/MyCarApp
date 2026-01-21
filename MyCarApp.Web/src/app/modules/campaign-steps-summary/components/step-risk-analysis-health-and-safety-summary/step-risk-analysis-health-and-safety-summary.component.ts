import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import {
    RiskAnalysisHealthAndSafetySummaryResult,
    riskAnalysisHSColumnCategoryStyle,
    riskAnalysisHSColumnCentredHeaderStyle,
    riskAnalysisHSColumnCentredStyle,
    riskAnalysisHSColumnHazMatsStyle,
    riskAnalysisHSColumnPPEStyle,
    riskAnalysisHSColumnRatingAFStyle,
    riskAnalysisHSColumnRatingBEStyle,
} from '@modules/campaign-steps-summary/models/risk-analysis-health-and-safty-summary/risk-analysis-health-and-safty-summary.model';

@Component({
    selector: 'rework-step-risk-analysis-health-and-safety-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule, CommonModule],
    templateUrl:
        './step-risk-analysis-health-and-safety-summary.component.html',
    styleUrl: './step-risk-analysis-health-and-safety-summary.component.scss',
})
export class StepRiskAnalysisHealthAndSafetySummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<RiskAnalysisHealthAndSafetySummaryResult>
        | undefined;
    @Input() data!: RiskAnalysisHealthAndSafetySummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<RiskAnalysisHealthAndSafetySummaryResult>[];

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<RiskAnalysisHealthAndSafetySummaryResult>[] {
        const reworkStepColumn = new TableColumnValue(
            'reworkStep',
            $localize`:@@stepsSummary.reworkStep:${this.defaultTranslation.stepsSummary.reworkStep}`,
            ColumnType.Link,
            true,
            false, // Disable sorting for complex objects
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnCentredStyle,
            riskAnalysisHSColumnCentredHeaderStyle,
        );
        const reworkStepNameColumn = new TableColumnValue(
            'stepName',
            $localize`:@@stepsSummary.reworkStepName:${this.defaultTranslation.stepsSummary.reworkStepName}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
        );
        const categoryColumn = new TableColumnValue(
            'category',
            $localize`:@@stepsSummary.category:${this.defaultTranslation.stepsSummary.category}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnCategoryStyle,
        );
        const subCategoryColumn = new TableColumnValue(
            'subCategory',
            $localize`:@@stepsSummary.subCategory:${this.defaultTranslation.stepsSummary.subCategory}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
        );
        const pictogramsHazMatsColumn = new TableColumnValue(
            'hazMats',
            $localize`:@@stepsSummary.pictogramsHazMats:${this.defaultTranslation.stepsSummary.pictogramsHazMats}`,
            ColumnType.ImageCollection,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnHazMatsStyle,
        );
        const detailsColumn = new TableColumnValue(
            'details',
            $localize`:@@stepsSummary.details:${this.defaultTranslation.stepsSummary.details}`,
            ColumnType.Description,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnHazMatsStyle,
        );
        const ratingBEColumn = new TableColumnValue(
            'ratingBE',
            $localize`:@@stepsSummary.ratingBE:${this.defaultTranslation.stepsSummary.ratingBE}`,
            ColumnType.CircleNumber,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnRatingBEStyle,
        );
        const pictogramsPPEColumn = new TableColumnValue(
            'ppEs',
            $localize`:@@stepsSummary.pictogramsPPE:${this.defaultTranslation.stepsSummary.pictogramsPPE}`,
            ColumnType.ImageCollection,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnPPEStyle,
        );
        const preventionColumn = new TableColumnValue(
            'prevention',
            $localize`:@@stepsSummary.prevention:${this.defaultTranslation.stepsSummary.prevention}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnPPEStyle,
        );
        const ratingAFColumn = new TableColumnValue(
            'ratingAF',
            $localize`:@@stepsSummary.ratingAF:${this.defaultTranslation.stepsSummary.ratingAF}`,
            ColumnType.CircleNumber,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisHSColumnRatingAFStyle,
        );

        return [
            reworkStepColumn,
            reworkStepNameColumn,
            categoryColumn,
            subCategoryColumn,
            pictogramsHazMatsColumn,
            detailsColumn,
            ratingBEColumn,
            pictogramsPPEColumn,
            preventionColumn,
            ratingAFColumn,
        ];
    }
}
