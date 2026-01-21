import {
    ChangeDetectorRef,
    Component,
    OnInit,
    AfterViewInit,
    ViewChild,
} from '@angular/core';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import {
    FormArray,
    FormBuilder,
    FormControl,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { CommonModule } from '@angular/common';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import {
    ColumnType,
    ISelectItem,
} from '@app/shared/components/table/models/table';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { HazardousMaterial } from '@app/modules/campaign-steps/models/step-risk-analysis/step-risk-analysis.model';
import {
    HazardousMaterial as HazardousMaterials,
    hazmatOptions,
} from '@app/modules/campaign-steps/enums/step-risk-analysis/hazardo-material.enum';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';

interface HazardousMaterialResource {
    id: string | number;
    name: string;
    types: string[] | string;
}

interface HazardousMaterialType {
    id: string | number;
    type: string;
}

@Component({
    selector: 'rework-create-hazardous-material',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        DropdownModule,
        TextInputComponent,
        TagModule,
        SelectInputComponent,
        TableBaseComponent,
        MenuComponent,
    ],
    templateUrl: './create-hazardous-material-modal.component.html',
    styleUrl: './create-hazardous-material-modal.component.scss',
})
export class CreateHazardousMaterialModalComponent
    implements OnInit, AfterViewInit
{
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<HazardousMaterial>
        | undefined;

    get data(): HazardousMaterialType[] {
        const formValue = this.hazmatTypesFA.value || [];
        return formValue.map((item: any, index: number) => ({
            ...item,
            id: item.id || `temp_${index}`,
        }));
    }
    campaignId!: string;
    defaultTranslation = DEFAULT_TRANSLATION;
    textInputTemplates: typeof TextInputTemplates = TextInputTemplates;

    hazmatTypesFA: FormArray = this.fb.array(
        [],
        [Validators.required, Validators.minLength(1)],
    );
    hazardousMaterialFC: FormControl = new FormControl(undefined);

    form: FormGroup = this.fb.group({
        id: [null],
        name: [undefined, [Validators.required, Validators.minLength(2)]],
        types: this.hazmatTypesFA,
    });

    tableItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            color: 'danger',
            click: (event: MouseEvent, resource: HazardousMaterialType) =>
                this.removeHazardousMaterial(resource),
        },
    ];

    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            click: () => this.save(),
            disabled: () => !this.form.valid,
        },
    ];

    hazmatTypesActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.addNewHazardousMaterial(),
            disabled: () => !this.hazardousMaterialFC.value?.value,
        },
    ];

    hazmatOptions: ISelectItem[] = hazmatOptions;
    columns!: TableColumnValue<any>[];

    resource: HazardousMaterialResource | undefined;
    isLoading = false;
    isInitialized = false;

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private fb: FormBuilder,
        private cdr: ChangeDetectorRef,
    ) {}

    ngOnInit(): void {
        this.initializeColumns();
        this.processResourceData();
    }

    ngAfterViewInit(): void {
        if (this.isInitialized) {
            this.initializeTableData();
        }
    }

    private initializeColumns(): void {
        this.columns = [
            new TableColumnValue(
                'type',
                $localize`:@@riskAnalysisHealthAndSafety.type:${DEFAULT_TRANSLATION.riskAnalysisHealthAndSafety.type}`,
                ColumnType.Enum,
                false,
                false,
            ),
        ];
    }

    private processResourceData(): void {
        try {
            if (this.config?.data?.resource) {
                this.resource = this.config.data.resource;
                this.form.patchValue({
                    name: this.resource?.name,
                    id: this.resource?.id,
                });

                const types = this.parseTypesData(this.resource?.types);

                types.forEach((type, index) =>
                    this.mapHazardousMaterial({ id: `temp_${index}`, type }),
                );

                this.isInitialized = true;
            }
        } catch (error) {
            console.error('Error processing resource data:', error);
        }
    }

    private parseTypesData(types: string[] | string | undefined): string[] {
        if (!types) return [];

        try {
            if (typeof types === 'string') {
                return types
                    .split(/,\s*/)
                    .filter((type: string) => type.trim().length > 0)
                    .map((type: string) => type.trim());
            } else if (Array.isArray(types)) {
                // Handle array format
                return types
                    .filter((type: any) => type && typeof type === 'string')
                    .map((type: any) => type.trim())
                    .filter((type: string) => type.length > 0);
            }
        } catch (error) {
            console.error('Error parsing types data:', error);
        }

        return [];
    }

    private addNewHazardousMaterial(): void {
        const selectedValue = this.hazardousMaterialFC.value?.value;

        if (selectedValue && this.isValidHazardousMaterial(selectedValue)) {
            this.hazmatTypesFA.push(
                this.fb.group({
                    type: [selectedValue, Validators.required],
                }),
            );

            this.hazmatOptions = this.hazmatOptions.filter(
                (option) => option.value !== selectedValue,
            );

            this.hazardousMaterialFC.reset();

            this.refresh();

            this.form.updateValueAndValidity();
        }
    }

    private isValidHazardousMaterial(type: string): boolean {
        return Boolean(
            type && typeof type === 'string' && type.trim().length > 0,
        );
    }

    private mapHazardousMaterial(h: HazardousMaterialType): void {
        if (this.isValidHazardousMaterial(h.type)) {
            this.hazmatTypesFA.push(
                this.fb.group({
                    type: [h.type, Validators.required],
                }),
            );

            this.hazmatOptions = this.hazmatOptions.filter(
                (option) => option.value !== h.type,
            );
        }
    }

    private removeHazardousMaterial(h: HazardousMaterialType): void {
        try {
            const currentValue = this.hazmatTypesFA.value;
            if (!currentValue) return;

            const index = currentValue.findIndex(
                (x: HazardousMaterialType) => x.type === h.type,
            );

            if (index !== undefined && index >= 0) {
                this.hazmatTypesFA.removeAt(index);

                this.hazmatOptions.push({
                    label:
                        HazardousMaterials[
                            h.type as keyof typeof HazardousMaterials
                        ] || h.type,
                    value: h.type,
                });

                this.refresh();

                this.form.updateValueAndValidity();
            }
        } catch (error) {
            console.error('Error removing hazardous material:', error);
        }
    }

    private save(): void {
        if (this.form.valid) {
            try {
                this.isLoading = true;

                const hazardousMaterial = {
                    ...this.form.value,
                    id: this.resource?.id || null,
                    types: this.hazmatTypesFA.value.map(
                        (x: HazardousMaterialType) => x.type,
                    ),
                };

                this.onClose(hazardousMaterial);
            } catch (error) {
                console.error('Error saving hazardous material:', error);
            } finally {
                this.isLoading = false;
            }
        } else {
            this.markFormGroupTouched();
        }
    }

    private markFormGroupTouched(): void {
        Object.keys(this.form.controls).forEach((key) => {
            const control = this.form.get(key);
            if (control) {
                control.markAsTouched();
                if (control instanceof FormGroup) {
                    this.markFormGroupTouched();
                }
            }
        });
    }

    private refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }

    private initializeTableData(): void {
        try {
            this.isLoading = true;

            this.cdr.detectChanges();
        } catch (error) {
            console.error('Error initializing table data:', error);
        } finally {
            this.isLoading = false;
        }
    }

    private onClose(value?: any): void {
        this.dialogRef.close(value);
    }
}
