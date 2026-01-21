import {
    ChangeDetectorRef,
    Component,
    Input,
    Optional,
    Self,
    ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormArray,
    FormBuilder,
    NgControl,
    ReactiveFormsModule,
} from '@angular/forms';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { HazardousMaterial } from '@app/modules/campaign-steps/models/step-risk-analysis/step-risk-analysis.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CreateHazardousMaterialModalComponent } from '@modules/campaign-steps/components/step-risk-analysis/create-hazardous-material-modal/create-hazardous-material-modal.component';
import { takeUntil } from 'rxjs/internal/operators/takeUntil';

@Component({
    selector: 'rework-step-risk-analysis-health-and-safety-hazardous-material',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        TableBaseComponent,
        MenuComponent,
    ],
    templateUrl:
        './step-risk-analysis-health-and-safety-hazardous-material.component.html',
    styleUrl:
        './step-risk-analysis-health-and-safety-hazardous-material.component.scss',
})
export class StepRiskAnalysisHealthAndSafetyHazardousMaterialComponent extends AbstractFormControlComponent<
    FormArray,
    HazardousMaterial[],
    string[]
> {
    @Input() step!: Step;

    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<HazardousMaterial>
        | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    vinLength: number | undefined = undefined;
    scanExample: string | undefined = undefined;
    displayExample: string | undefined = undefined;
    columns: TableColumnValue<any>[];

    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openHazardousMaterialModal(),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    tableItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            color: 'danger',
            click: (event: MouseEvent, resource: HazardousMaterial) =>
                this.removeHazardousMaterial(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.EDIT,
            type: MenuItemType.ROUNDED,
            text: true,
            label: '',
            click: (event: MouseEvent, resource: HazardousMaterial) =>
                this.openHazardousMaterialModal(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
        private fb: FormBuilder,
        private dialog: DialogService,
    ) {
        super(ngControl, cdr);
        const syncFormBuilder = (hazardousMaterials: HazardousMaterial[]) => {
            this.syncForm = this.fb.array([]);

            hazardousMaterials.forEach((h) => this.mapHazardousMaterial(h));

            return this.syncForm;
        };

        const mapFromForm = (data: any[]) => {
            data.map((hazardousMaterial) => {
                const types: string[] = (
                    hazardousMaterial.types.split(', ') ?? []
                ).map((type: string) => {
                    return type;
                });
                return {
                    id: hazardousMaterial.id,
                    name: hazardousMaterial.name,
                    types: types,
                };
            });

            return data;
        };

        this.enableSyncForm(syncFormBuilder, undefined, mapFromForm);

        this.columns = [
            new TableColumnValue(
                'name',
                $localize`:@@riskAnalysisHealthAndSafety.name:${DEFAULT_TRANSLATION.riskAnalysisHealthAndSafety.name}`,
                ColumnType.Text,
                false,
                false,
            ),
            new TableColumnValue(
                'types',
                $localize`:@@riskAnalysisHealthAndSafety.types:${DEFAULT_TRANSLATION.riskAnalysisHealthAndSafety.types}`,
                ColumnType.Enum,
                false,
                false,
            ),
        ];
    }

    addNewHazardousMaterial(val: { name: string; types: string[] }) {
        if (val) {
            this.syncForm?.push(
                this.fb.group({
                    id: null,
                    name: [val.name],
                    types: [(val.types ?? []).join(', ').toString()],
                }),
            );

            this.refresh();
        }
    }

    mapHazardousMaterial(h: HazardousMaterial) {
        this.syncForm?.push(
            this.fb.group({
                id: [h.id],
                name: [h.name],
                types: [(h.types ?? []).join(', ').toString()],
            }),
        );
    }

    private removeHazardousMaterial(h: HazardousMaterial) {
        const index = (<HazardousMaterial[]>this.syncForm?.value)?.findIndex(
            (x) => x.name == h.name,
        );
        if (index != null && index >= 0) this.syncForm?.removeAt(index);
    }
    private openHazardousMaterialModal(resource?: any): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resource: resource ?? undefined,
            },
        };
        const dialogRef = this.dialog.open(
            CreateHazardousMaterialModalComponent,
            dialogConfig,
        );
        dialogRef.onClose
            .pipe(takeUntil(this.destroy$))
            .subscribe(
                (value?: { id: string; name: string; types: string[] }) => {
                    // add new item to form array
                    if (value && value.id == null && !resource) {
                        this.addNewHazardousMaterial(value);
                        return;
                    }
                    // update existing form array item when id == null
                    if (value && value.id == null && resource) {
                        const index = this.findIndexByNameAndType(
                            resource.name,
                            resource.types,
                        );
                        this.updateHazardousMaterial(value, index);
                        return;
                    }
                    // update existing form array item with id !== null
                    if (value && value.id != null) {
                        this.updateHazardousMaterial(value);
                        return;
                    }
                },
            );
    }
    private updateHazardousMaterial(
        value: {
            id: string;
            name: string;
            types: string[];
        },
        ind?: number,
    ) {
        const index =
            ind ??
            (<HazardousMaterial[]>this.syncForm?.value)?.findIndex(
                (x) => x.id == value.id,
            );
        if (index != null && index >= 0) {
            const mappedValue = {
                id: value.id,
                name: value.name,
                types: (value.types ?? []).join(', ').toString(),
            };
            this.syncForm?.at(index).patchValue(mappedValue);
        }
        this.refresh();
    }

    private findIndexByNameAndType(name: string, types: string): number {
        return (<HazardousMaterial[]>this.syncForm?.value)?.findIndex(
            (x) => x.name == name && x.types.includes(types),
        );
    }

    private refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }
}
