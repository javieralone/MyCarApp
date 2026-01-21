import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
import { Subject, takeUntil } from 'rxjs';
import { StepSubstep } from '@app/modules/campaign-steps/models/step-substeps/step-substep.model';
import { StepSubstepModalComponent } from '@modules/campaign-steps/components/step-substeps/step-substep-modal/step-substep-modal.component';
import { StepSubstepService } from '@app/modules/campaign-steps/services/step-substeps/step-substep.service';
import { ConfirmType } from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';

@Component({
    selector: 'rework-step-substep-collection',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, MenuComponent],
    templateUrl: './step-substep-collection.component.html',
    styleUrl: './step-substep-collection.component.scss',
})
export class StepSubstepCollectionComponent implements OnDestroy {
    @Input() step!: Step;
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<StepSubstep>
        | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<StepSubstep>[];
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openStepSubstepModal(),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepSubstep) =>
                this.confirmRemoveSubStep(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.UP,
            click: (event: MouseEvent, resource: StepSubstep) => {
                this.order(resource, resource.order - 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.DOWN,
            click: (event: MouseEvent, resource: StepSubstep) => {
                this.order(resource, resource.order + 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.EDIT,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepSubstep) =>
                this.openStepSubstepModal(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    selectedResource!: StepSubstep;
    private destroy$: Subject<boolean> = new Subject<boolean>();
    stepSubStepsData!: StepSubstep[];

    constructor(
        public stepSubstepService: StepSubstepService,
        private dialog: DialogService,
        private substepService: StepSubstepService,
        private confirmService: ConfirmService,
        private stepService: StepService,
    ) {
        this.tableColumns = this.getTableColumns();
        this.stepService.currentStepId$
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private loadStepPartsData(): void {
        const filter = new FilteredCollection();
        filter.pageNumber = 1;
        filter.recordsPerPage = 1000;

        this.substepService
            .getFilteredCollection(filter)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                this.stepSubStepsData = response.results || [];
            });
    }
    private getTableColumns(): TableColumnValue<StepSubstep>[] {
        const orderColumn = new TableColumnValue(
            'order',
            $localize`:@@substep.order:${this.defaultTranslation.substep.order}`,
            ColumnType.Text,
            false,
            true,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            '50px',
        );
        const descriptionColumn = new TableColumnValue(
            'description',
            $localize`:@@substep.description:${this.defaultTranslation.substep.description}`,
            ColumnType.Text,
            false,
            true,
        );

        return [orderColumn, descriptionColumn];
    }

    private openStepSubstepModal(resource?: StepSubstep): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resource: resource,
            },
        };
        const dialogRef = this.dialog.open(
            StepSubstepModalComponent,
            dialogConfig,
        );
        dialogRef.onClose
            .pipe(takeUntil(this.destroy$))
            .subscribe((value?: boolean) => {
                if (value) {
                    this.refresh();
                }
            });
    }
    private confirmRemoveSubStep(resource: StepSubstep): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToDeleteThisSubstep: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToDeleteThisSubstep}`,
            acceptClick: () => this.deleteStepSubstep(resource),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }

    private deleteStepSubstep(resource: StepSubstep): void {
        this.substepService
            .deleteById(resource?.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }
    private order(step: StepSubstep, order: number): void {
        this.substepService
            .order(step.id, order)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private refresh(): void {
        this.loadStepPartsData();
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
