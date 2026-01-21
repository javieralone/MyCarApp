import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { TableModule } from 'primeng/table';
import {
    connectorsSummaryColumnCentredStyle,
    ConnectorSummaryResult,
    connectorsSummaryElementColumnStyle,
} from '@modules/campaign-steps-summary/models/connector-summary/connector-summary.model';

@Component({
    selector: 'rework-step-connectors-summary',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, TableModule, CommonModule],
    templateUrl: './step-connectors-summary.component.html',
    styleUrl: './step-connectors-summary.component.scss',
})
export class StepConnectorsSummaryComponent {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<ConnectorSummaryResult>
        | undefined;
    @Input() data!: ConnectorSummaryResult[];
    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<ConnectorSummaryResult>[];

    constructor() {
        this.tableColumns = this.getTableColumns();
    }
    getTableColumns(): TableColumnValue<ConnectorSummaryResult>[] {
        const reworkStepColumn = new TableColumnValue(
            'reworkStep',
            $localize`:@@stepsSummary.reworkStep:${this.defaultTranslation.stepsSummary.reworkStep}`,
            ColumnType.Link,
            true,
            false, // Disable sorting for complex objects
            undefined,
            undefined,
            undefined,
            connectorsSummaryColumnCentredStyle,
            connectorsSummaryColumnCentredStyle,
        );
        const elementColumn = new TableColumnValue(
            'element',
            $localize`:@@stepsSummary.element:${this.defaultTranslation.stepsSummary.element}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
            undefined,
            undefined,
            connectorsSummaryElementColumnStyle,
        );
        const countColumn = new TableColumnValue(
            'count',
            $localize`:@@stepsSummary.count:${this.defaultTranslation.stepsSummary.count}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
        );
        const typeColumn = new TableColumnValue(
            'type',
            $localize`:@@stepsSummary.type:${this.defaultTranslation.stepsSummary.type}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
        );
        const torqueColumn = new TableColumnValue(
            'torque',
            $localize`:@@stepsSummary.torque:${this.defaultTranslation.stepsSummary.torque}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
            undefined,
        );
        const replacementColumn = new TableColumnValue(
            'isReplacement',
            $localize`:@@stepsSummary.replacement:${this.defaultTranslation.stepsSummary.replacement}`,
            ColumnType.Boolean,
            true,
            true, // Enable sorting
        );
        const dimensionColumn = new TableColumnValue(
            'dimension',
            $localize`:@@stepsSummary.dimension:${this.defaultTranslation.stepsSummary.dimension}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
        );
        const toolTypeColumn = new TableColumnValue(
            'toolType',
            $localize`:@@stepsSummary.toolType:${this.defaultTranslation.stepsSummary.toolType}`,
            ColumnType.Text,
            true,
            true, // Enable sorting
        );

        return [
            reworkStepColumn,
            elementColumn,
            countColumn,
            typeColumn,
            torqueColumn,
            replacementColumn,
            dimensionColumn,
            toolTypeColumn,
        ];
    }
}
