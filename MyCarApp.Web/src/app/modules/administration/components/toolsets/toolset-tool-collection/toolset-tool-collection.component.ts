import { NotificationService } from '@app/shared/components/notification/services/notification.service';
import {
    ChangeDetectorRef,
    Component,
    Input,
    OnDestroy,
    Optional,
    Self,
    ViewChild,
} from '@angular/core';
import {
    FormArray,
    NgControl,
    FormBuilder,
    Validators,
    ReactiveFormsModule,
} from '@angular/forms';
import { Tool } from '@app/modules/administration/models/tool/tool.model';
import { ToolService } from '@app/modules/administration/services/tool/tool.service';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { Observable, of, Subject, takeUntil } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';

@Component({
    selector: 'rework-toolset-tool-collection',
    standalone: true,
    imports: [
        TableBaseComponent,
        AutoCompleteInputComponent,
        MenuComponent,
        ReactiveFormsModule,
    ],
    templateUrl: './toolset-tool-collection.component.html',
    styleUrl: './toolset-tool-collection.component.scss',
})
export class ToolsetToolCollectionComponent
    extends AbstractFormControlComponent<FormArray, Tool[], string[]>
    implements OnDestroy
{
    @Input() set profitCenterId(pf: string) {
        this._profitCenterId = pf;
        if (pf) {
            this.toolFC.enable();
        }
        if (!pf) {
            this.toolFC.reset();
            this.toolFC.disable();
            this.syncForm?.clear();
            this.refresh();
        }
    }
    get profitCenterId(): string {
        return this._profitCenterId;
    }
    @Input() workplaceId!: string;
    @Input() toolsetId!: number;

    @ViewChild(TableBaseComponent) table: TableBaseComponent<Tool> | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    columns: TableColumnValue<any>[];
    toolFC = this.fb.control(
        { value: undefined, disabled: true },
        Validators.required,
    );
    tools$: Observable<Tool[]> = of([]);
    private _profitCenterId!: string;
    protected override destroy$ = new Subject<boolean>();

    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.assignToolToToolset(),
            disabled: () => !this.toolFC.valid,
        },
    ];
    tableMenuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            color: 'danger',
            click: (event: MouseEvent, resource: Tool) =>
                this.removeTool(resource),
        },
    ];
    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
        private fb: FormBuilder,
        private toolService: ToolService,
        private notificationService: NotificationService,
    ) {
        super(ngControl, cdr);
        const syncFormBuilder = (tools: Tool[]) => {
            this.syncForm = this.fb.array([]);

            tools.forEach((t) => this.mapTool(t));

            return this.syncForm;
        };

        const mapFromForm = (data: any[]) => {
            return data.map((d) => d.id);
        };

        this.enableSyncForm(syncFormBuilder, undefined, mapFromForm);

        this.columns = [
            new TableColumnValue(
                'serialNumber',
                $localize`:@@toolset.serialNumber:${DEFAULT_TRANSLATION.toolset.serialNumber}`,
                ColumnType.Text,
                false,
                false,
            ),
            new TableColumnValue(
                'internalIdentifier',
                $localize`:@@tool.internalIdentifier:${DEFAULT_TRANSLATION.tool.internalIdentifier}`,
                ColumnType.Text,
                false,
                false,
            ),
            new TableColumnValue(
                'name',
                $localize`:@@toolset.name:${DEFAULT_TRANSLATION.toolset.name}`,
                ColumnType.Enum,
                false,
                false,
            ),
        ];
    }

    private assignToolToToolset() {
        const selectedTool: Tool = this.toolFC.value as any;
        const exists = this.syncForm?.controls.find(
            (x) => x.value.id == selectedTool.id,
        );
        if (!exists) {
            this.mapTool(selectedTool);
            this.toolFC.reset();
            this.refresh();
        }
        if (exists) {
            this.notificationService.showError(
                $localize`:@@toolset.toolAlreadyAssignedToToolset:${DEFAULT_TRANSLATION.toolset.toolAlreadyAssignedToToolset}`,
            );
        }
    }

    private mapTool(t: Tool) {
        this.syncForm?.push(
            this.fb.group({
                id: [t.id],
                name: [t.name],
                serialNumber: [t.serialNumber],
                internalIdentifier: [t.internalIdentifier],
            }),
        );
    }

    private removeTool(t: Tool) {
        const index = this.syncForm?.controls.findIndex(
            (x) => x.value.id === t.id,
        );

        if (index !== undefined && index > -1) {
            this.syncForm?.removeAt(index);
            this.refresh();
        }
    }

    private refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }

    getTools(filter: AutoCompleteCompleteEvent) {
        this.tools$ = this.toolService
            .getToolsList({
                profitCenterId: this.profitCenterId,
                workplaceId: this.workplaceId,
                filter: filter.query,
                toolsetId: this.toolsetId,
            })
            .pipe(takeUntil(this.destroy$));
    }

    override ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
