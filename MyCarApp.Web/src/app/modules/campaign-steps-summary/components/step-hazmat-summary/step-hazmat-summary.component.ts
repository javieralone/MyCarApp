import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import {
    hazMatSummaryCentredColumnStyle,
    HazmatSummaryResult,
} from '@modules/campaign-steps-summary/models/hazmat-summary/hazmat-summary.model';

@Component({
    selector: 'rework-step-hazmat-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule],
    templateUrl: './step-hazmat-summary.component.html',
    styleUrl: './step-hazmat-summary.component.scss',
})
export class StepHazMatSummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<HazmatSummaryResult>
        | undefined;
    @Input() data!: HazmatSummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<HazmatSummaryResult>[]; // Updated type

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<HazmatSummaryResult>[] {
        const pictogramColumn = new TableColumnValue(
            'pictograms',
            $localize`:@@stepsSummary.pictogramHazMat:${this.defaultTranslation.stepsSummary.pictogramsHazMats}`,
            ColumnType.ImageCollection,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            hazMatSummaryCentredColumnStyle,
            hazMatSummaryCentredColumnStyle,
        );
        const nameColumn = new TableColumnValue(
            'name',
            $localize`:@@stepsSummary.nameHazMat:${this.defaultTranslation.stepsSummary.nameHazMat}`,
            ColumnType.Enum,
            true,
            true, // Enable sorting
        );
        const reworkStepColumn = new TableColumnValue(
            'reworkStep',
            $localize`:@@stepsSummary.reworkSteps:${this.defaultTranslation.stepsSummary.reworkSteps}`,
            ColumnType.LinkCollection,
            true,
            false, // Disable sorting for arrays
        );

        return [pictogramColumn, nameColumn, reworkStepColumn];
    }
}
