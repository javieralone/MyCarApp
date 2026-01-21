import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { Brand } from '@app/modules/administration/models/brands-and-models/brand.model';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import { ColumnType } from '@app/shared/components/table/models/table';
import { ActivatedRoute, Router } from '@angular/router';
import { BrandService } from '@app/modules/administration/services/brands-and-models/brand.service';
import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { ConfirmType } from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';

@Component({
    selector: 'rework-brand-collection',
    standalone: true,
    imports: [
        CommonModule,
        MenuComponent,
        TableBaseComponent,
        ContentWrapperComponent,
    ],
    templateUrl: './brand-collection.component.html',
    styleUrl: './brand-collection.component.scss',
})
export class BrandCollectionComponent {
    @ViewChild(TableBaseComponent) table: TableBaseComponent<Brand> | undefined;

    menuItemsStart: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openCreateUpdateBrandResource(),
        },
    ];
    rowItems: MenuItem[] = this.createBrandMenu();
    tableColumns!: TableColumnValue<Brand>[];
    tableFilterKeyType: TableFilterKeyType = 'BrandsTable';
    defaultTranslation = DEFAULT_TRANSLATION;

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        public brandService: BrandService,
        private confirmService: ConfirmService,
    ) {
        this.tableColumns = this.getTableColumns();
    }

    private getTableColumns(): TableColumnValue<Brand>[] {
        const nameColumn = new TableColumnValue(
            'name',
            $localize`:@@brand.name:${DEFAULT_TRANSLATION.brand.name}`,
            ColumnType.Text,
            false,
            false,
        );

        return [nameColumn];
    }

    private createBrandMenu(): MenuItem[] {
        const menuItems = [
            {
                ...MENU_ITEM_TEMPLATES.EDIT,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: Brand) =>
                    this.openCreateUpdateBrandResource(resource),
            },
            {
                ...MENU_ITEM_TEMPLATES.DELETE,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: Brand) =>
                    this.confirmRemoveBrand(resource),
            },
        ];
        return menuItems;
    }
    private confirmRemoveBrand(resource: Brand): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToDeleteThisBrand: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToDeleteThisBrand}`,
            acceptClick: () =>
                this.brandService
                    .deleteById(resource.id)
                    .subscribe(() => this.refresh()),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }
    private openCreateUpdateBrandResource(brand?: Brand): void {
        if (!brand?.id) {
            this.router.navigate(['brand'], {
                relativeTo: this.route,
            });
            return;
        }

        this.router.navigate([brand?.id], {
            relativeTo: this.route,
        });
    }
    private refresh() {
        if (this.table) {
            this.table.refreshData();
        }
    }
}
