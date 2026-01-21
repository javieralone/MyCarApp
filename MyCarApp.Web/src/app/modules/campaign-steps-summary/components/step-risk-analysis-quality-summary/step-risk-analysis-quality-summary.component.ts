import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';

import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import {
    riskAnalysisQualityColumnCategoryStyle,
    riskAnalysisQualityColumnCentredStyle,
    riskAnalysisQualityColumnHazMatsStyle,
    riskAnalysisQualityColumnPPEStyle,
    riskAnalysisQualityColumnRatingAFStyle,
    riskAnalysisQualityColumnRatingBEStyle,
    RiskAnalysisQualitySummaryResult,
} from '@modules/campaign-steps-summary/models/risk-analysis-quality-summary/risk-analysis-quality-summary.model';

@Component({
    selector: 'rework-step-risk-analysis-quality-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule, CommonModule],
    templateUrl: './step-risk-analysis-quality-summary.component.html',
    styleUrl: './step-risk-analysis-quality-summary.component.scss',
})
export class StepRiskAnalysisQualitySummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<RiskAnalysisQualitySummaryResult>
        | undefined;
    @Input() data!: RiskAnalysisQualitySummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<RiskAnalysisQualitySummaryResult>[];

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<RiskAnalysisQualitySummaryResult>[] {
        const reworkStepColumn = new TableColumnValue(
            'reworkStep',
            $localize`:@@stepsSummary.reworkStep:${this.defaultTranslation.stepsSummary.reworkStep}`,
            ColumnType.Link,
            true,
            false, // Disable sorting for complex objects
            undefined,
            undefined,
            undefined,
            riskAnalysisQualityColumnCentredStyle,
            riskAnalysisQualityColumnCentredStyle,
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
            riskAnalysisQualityColumnCategoryStyle,
        );
        const subCategoryColumn = new TableColumnValue(
            'subCategory',
            $localize`:@@stepsSummary.subCategory:${this.defaultTranslation.stepsSummary.subCategory}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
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
            riskAnalysisQualityColumnHazMatsStyle,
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
            riskAnalysisQualityColumnRatingBEStyle,
            riskAnalysisQualityColumnCentredStyle,
        );

        const preventionColumn = new TableColumnValue(
            'prevention',
            $localize`:@@stepsSummary.prevention:${this.defaultTranslation.stepsSummary.prevention}`,
            ColumnType.Description,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            riskAnalysisQualityColumnPPEStyle,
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
            riskAnalysisQualityColumnRatingAFStyle,
            riskAnalysisQualityColumnCentredStyle,
        );

        return [
            reworkStepColumn,
            reworkStepNameColumn,
            categoryColumn,
            subCategoryColumn,
            detailsColumn,
            ratingBEColumn,
            preventionColumn,
            ratingAFColumn,
        ];
    }
}
