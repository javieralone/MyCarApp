import { CommonModule } from '@angular/common';
import { Component, OnDestroy, ViewChild, type OnInit } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { UserService } from '@app/modules/users/services/user.service';
import { Observable, Subject, takeUntil } from 'rxjs';

import { UserUpdate } from '@app/modules/users/models/user.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { Campaign } from '@app/modules/campaigns/models/campaign.model';
import { ProjectService } from '@app/modules/projects/services/project.service';
import {
    campaignStatusTags,
    campaignStatusTagValues,
} from '@app/modules/campaigns/enums/campaign-status.enum';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CreateCampaignModalComponent } from '@app/modules/campaigns/components/create-campaign-modal/create-campaign-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { TreeTableModule } from 'primeng/treetable';
import { TreeTableComponent } from '@shared/components/tree-table/tree-table.component';

@Component({
    selector: 'rework-campaign-collection',
    standalone: true,
    imports: [
        CommonModule,
        CommonModule,
        MenuComponent,
        TreeTableModule,
        TreeTableComponent,
    ],
    providers: [DialogService],
    templateUrl: './campaign-collection.component.html',
    styleUrl: './campaign-collection.component.scss',
})
export class CampaignCollectionComponent implements OnInit, OnDestroy {
    @ViewChild(TreeTableComponent) table:
        | TreeTableComponent<Campaign>
        | undefined;

    currentUser$!: Observable<UserUpdate | undefined>;
    tableColumns!: TableColumnValue<Campaign>[];
    defaultTranslation = DEFAULT_TRANSLATION;
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openCreateUpdateCampaignModal(),
        },
    ];
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.EDITOR,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: Campaign) =>
                this.openCampaignsEditor(resource),
        },
    ];

    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        public campaignService: CampaignService,
        public projectService: ProjectService,
        private dialog: DialogService,
        private userService: UserService,
        private router: Router,
        private route: ActivatedRoute,
    ) {
        this.tableColumns = this.getTableColumns();
    }

    ngOnInit(): void {
        this.currentUser$ = this.userService.currentUser$;
    }

    getTableColumns(): TableColumnValue<Campaign>[] {
        const numberColumn = new TableColumnValue(
            'number',
            $localize`:@@campaign.number:${this.defaultTranslation.campaign.number}`,
            ColumnType.Text,
            true,
            false,
        );
        const revisionColumn = new TableColumnValue(
            'version',
            $localize`:@@campaign.revision:${this.defaultTranslation.campaign.revision}`,
            ColumnType.Text,
            true,
            false,
        );
        const numberCustomerColumn = new TableColumnValue(
            'numberCustomer',
            $localize`:@@campaign.numberCustomer:${this.defaultTranslation.campaign.numberCustomer}`,
            ColumnType.Text,
            true,
            false,
        );

        const titleColumn = new TableColumnValue(
            'title',
            $localize`:@@campaign.title:${this.defaultTranslation.campaign.title}`,
            ColumnType.Text,
            true,
            false,
            undefined,
        );
        const statusColumn = new TableColumnValue(
            'status',
            $localize`:@@campaign.status:${this.defaultTranslation.campaign.status}`,
            ColumnType.Tagged,
            true,
            false,
            undefined,
            campaignStatusTags,
            campaignStatusTagValues,
        );
        const typeColumn = new TableColumnValue(
            'type',
            $localize`:@@campaign.type:${this.defaultTranslation.campaign.type}`,
            ColumnType.Text,
            true,
            false,
            undefined,
        );

        return [
            numberColumn,
            revisionColumn,
            titleColumn,
            statusColumn,
            typeColumn,
            numberCustomerColumn,
        ];
    }
    refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }
    openCreateUpdateCampaignModal(resource?: Campaign): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '1100px',
            height: '650px',
            closable: false,
            modal: true,
            data: {
                resource: resource,
            },
        };
        const dialogRef = this.dialog.open(
            CreateCampaignModalComponent,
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
    openCampaignsEditor(resource?: Campaign): void {
        if (!resource?.id) return;

        this.campaignService.setCurrentCampaignId(resource.id);

        this.router.navigate([resource.id], {
            relativeTo: this.route,
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
