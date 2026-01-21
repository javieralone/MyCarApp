import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import { PartSummaryResult } from '@modules/campaign-steps-summary/models/part-summary/part-summary.model';

@Component({
    selector: 'rework-step-parts-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule],
    templateUrl: './step-parts-summary.component.html',
    styleUrl: './step-parts-summary.component.scss',
})
export class StepPartsSummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<PartSummaryResult>
        | undefined;
    @Input() data!: PartSummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<PartSummaryResult>[]; // Updated type

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<PartSummaryResult>[] {
        const countColumn = new TableColumnValue(
            'count',
            $localize`:@@stepsSummary.count:${this.defaultTranslation.stepsSummary.count}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
        );

        const partNameColumn = new TableColumnValue(
            'name',
            $localize`:@@stepsSummary.partName:${this.defaultTranslation.stepsSummary.partName}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
        );
        const partNumberColumn = new TableColumnValue(
            'number',
            $localize`:@@stepsSummary.partNumber:${this.defaultTranslation.stepsSummary.partNumber}`,
            ColumnType.Text,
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

        return [
            countColumn,
            partNameColumn,
            partNumberColumn,
            reworkStepColumn,
        ];
    }
}
