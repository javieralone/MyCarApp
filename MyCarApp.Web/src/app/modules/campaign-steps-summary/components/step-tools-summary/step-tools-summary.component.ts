import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import {
    ToolsSummaryResult,
    toolSummaryColumnRightHeaderStyle,
    toolSummaryColumnStyle,
    toolSummaryValueColumnStyle,
} from '@modules/campaign-steps-summary/models/tool-summary/tool-summary.model';

@Component({
    selector: 'rework-step-tools-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule, CommonModule],
    templateUrl: './step-tools-summary.component.html',
    styleUrl: './step-tools-summary.component.scss',
})
export class StepToolsSummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<ToolsSummaryResult>
        | undefined;
    @Input() data!: ToolsSummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<ToolsSummaryResult>[];

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<ToolsSummaryResult>[] {
        const toolColumn = new TableColumnValue(
            'tool',
            $localize`:@@stepsSummary.tool:${this.defaultTranslation.stepsSummary.tool}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            toolSummaryColumnStyle,
        );
        const valueColumn = new TableColumnValue(
            'value',
            $localize`:@@stepsSummary.value:${this.defaultTranslation.stepsSummary.value}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            toolSummaryValueColumnStyle,
            toolSummaryColumnRightHeaderStyle,
        );

        const unitColumn = new TableColumnValue(
            'unit',
            $localize`:@@stepsSummary.unit:${this.defaultTranslation.stepsSummary.unit}`,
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

        return [toolColumn, valueColumn, unitColumn, reworkStepColumn];
    }
}
