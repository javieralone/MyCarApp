import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import { ColumnType } from '@app/shared/components/table/models/table';
import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { Model } from '@app/modules/administration/models/brands-and-models/model.model';
import { ModelService } from '@app/modules/administration/services/brands-and-models/model.service';
import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { ConfirmType } from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';

import { ModelModalComponent } from '@app/modules/administration/components/brands-and-models/model-modal/model-modal.component';
import { takeUntil } from 'rxjs/internal/operators/takeUntil';
import { Subject } from 'rxjs/internal/Subject';

@Component({
    selector: 'rework-model-collection',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, ContentWrapperComponent],
    templateUrl: './model-collection.component.html',
    styleUrl: './model-collection.component.scss',
})
export class ModelCollectionComponent {
    @ViewChild(TableBaseComponent) table: TableBaseComponent<Model> | undefined;

    @Input() set refreshTableTrigger(r: boolean) {
        if (r) {
            this.refresh();
        }
    }
    @Input() brandId!: string;

    rowItems: MenuItem[] = this.createModelMenu();
    tableColumns!: TableColumnValue<Model>[];
    tableFilterKeyType: TableFilterKeyType = 'ModelsTable';
    defaultTranslation = DEFAULT_TRANSLATION;
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        public modelService: ModelService,
        private confirmService: ConfirmService,
        private dialog: DialogService,
    ) {
        this.tableColumns = this.getTableColumns();
        this.clearAdvancedFilter();
    }

    private getTableColumns(): TableColumnValue<Model>[] {
        const nameColumn = new TableColumnValue(
            'name',
            $localize`:@@model.name:${DEFAULT_TRANSLATION.model.name}`,
            ColumnType.Text,
            true,
            false,
        );

        return [nameColumn];
    }

    private createModelMenu(): MenuItem[] {
        const menuItems = [
            {
                ...MENU_ITEM_TEMPLATES.EDIT,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: Model) =>
                    this.openUpdateModelModal(resource),
            },
            {
                ...MENU_ITEM_TEMPLATES.DELETE,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: Model) =>
                    this.confirmRemoveModel(resource),
            },
        ];
        return menuItems;
    }
    private confirmRemoveModel(resource: Model): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToDeleteThisModel: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToDeleteThisModel}`,
            acceptClick: () =>
                this.modelService
                    .deleteById(resource.id)
                    .subscribe(() => this.refresh()),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }
    private openUpdateModelModal(model: Model): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '400px',
            height: '300px',
            closable: false,
            modal: true,
            data: {
                resource: model,
            },
        };
        const dialogRef = this.dialog.open(ModelModalComponent, dialogConfig);
        dialogRef.onClose
            .pipe(takeUntil(this.destroy$))
            .subscribe((value?: boolean) => {
                if (value) {
                    this.refresh();
                }
            });
    }
    private refresh() {
        if (this.table) {
            this.table.refreshData();
        }
    }

    public clearAdvancedFilter() {
        const advanced = { advanced: {} };
        this.setFilterInSessionStorage(advanced);
        const advancedFilterValues = { advancedFilterValues: {} };
        this.setFilterInSessionStorage(advancedFilterValues);
    }

    private setFilterInSessionStorage(val: any): void {
        let filterValues = this.getFilterFromSessionStorage();
        filterValues = { ...filterValues, ...val };
        if (this.tableFilterKeyType) {
            sessionStorage.setItem(
                this.tableFilterKeyType,
                JSON.stringify(filterValues),
            );
        }
    }

    private getFilterFromSessionStorage(): any | null {
        const filter = sessionStorage.getItem(this.tableFilterKeyType);

        if (filter) return JSON.parse(filter);

        return null;
    }
}
