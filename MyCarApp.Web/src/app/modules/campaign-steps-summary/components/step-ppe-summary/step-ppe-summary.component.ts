import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import {
    ppeSummaryColumnCentredStyle,
    PPESummaryResult,
} from '@modules/campaign-steps-summary/models/ppe-summary/ppe-summary.model';

@Component({
    selector: 'rework-step-ppe-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule, CommonModule],
    templateUrl: './step-ppe-summary.component.html',
    styleUrl: './step-ppe-summary.component.scss',
})
export class StepPpeSummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<PPESummaryResult>
        | undefined;
    @Input() data!: PPESummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<PPESummaryResult>[];

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<PPESummaryResult>[] {
        const pictogramColumn = new TableColumnValue(
            'pictogram',
            $localize`:@@stepsSummary.pictogramPPE:${this.defaultTranslation.stepsSummary.pictogramPPE}`,
            ColumnType.Image,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            ppeSummaryColumnCentredStyle,
            ppeSummaryColumnCentredStyle,
        );
        const nameColumn = new TableColumnValue(
            'name',
            $localize`:@@stepsSummary.namePPE:${this.defaultTranslation.stepsSummary.namePPE}`,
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
            undefined,
        );

        return [pictogramColumn, nameColumn, reworkStepColumn];
    }
}
