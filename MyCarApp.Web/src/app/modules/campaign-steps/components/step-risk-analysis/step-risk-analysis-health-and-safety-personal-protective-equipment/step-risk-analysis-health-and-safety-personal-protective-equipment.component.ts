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
    FormControl,
    NgControl,
    ReactiveFormsModule,
} from '@angular/forms';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import {
    ColumnType,
    ISelectItem,
} from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { PersonalProtectiveEquipment } from '@app/modules/campaign-steps/models/step-risk-analysis/step-risk-analysis.model';
import {
    PersonalProtectiveEquipment as PersonalProtectiveEquipments,
    personalProtectiveEquipmentOptions,
} from '@app/modules/campaign-steps/enums/step-risk-analysis/personal-protective-equipment.enum';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
@Component({
    selector:
        'rework-step-risk-analysis-health-and-safety-personal-protective-equipment',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        SelectInputComponent,
        TableBaseComponent,
        MenuComponent,
    ],
    templateUrl:
        './step-risk-analysis-health-and-safety-personal-protective-equipment.component.html',
    styleUrl:
        './step-risk-analysis-health-and-safety-personal-protective-equipment.component.scss',
})
export class StepRiskAnalysisHealthAndSafetyPersonalProtectiveEquipmentComponent extends AbstractFormControlComponent<
    FormArray,
    PersonalProtectiveEquipment[],
    string[]
> {
    @Input() step!: Step;
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<PersonalProtectiveEquipment>
        | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    vinLength: number | undefined = undefined;
    scanExample: string | undefined = undefined;
    displayExample: string | undefined = undefined;
    ppeOptions: ISelectItem[] = personalProtectiveEquipmentOptions;
    columns: TableColumnValue<any>[];
    public get canSave(): boolean {
        return this.personalProtectiveEquipmentFC.value?.value;
    }
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.addNewPersonalProtectiveEquipment(),
            disabled: () => !this.canSave,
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
            click: (event: MouseEvent, resource: PersonalProtectiveEquipment) =>
                this.removePersonalProtectiveEquipment(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    personalProtectiveEquipmentFC: FormControl = new FormControl(undefined);
    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
        private fb: FormBuilder,
    ) {
        super(ngControl, cdr);
        const syncFormBuilder = (
            personalProtectiveEquipments: PersonalProtectiveEquipment[],
        ) => {
            this.syncForm = this.fb.array([]);
            this.ppeOptions = personalProtectiveEquipmentOptions;
            this.personalProtectiveEquipmentFC.setValue(undefined);

            personalProtectiveEquipments.forEach((h) =>
                this.mapPersonalProtectiveEquipment(h),
            );

            return this.syncForm;
        };

        const mapFromForm = (data: any[]) => {
            const deps: any[] = [];

            data.map((ppe) => deps.push(ppe.title));
            return deps;
        };

        this.enableSyncForm(syncFormBuilder, undefined, mapFromForm);
        this.syncForm?.markAsDirty();
        this.syncForm?.markAsTouched();

        this.columns = [
            new TableColumnValue(
                'title',
                $localize`:@@riskAnalysisHealthAndSafety.name:${DEFAULT_TRANSLATION.riskAnalysisHealthAndSafety.name}`,
                ColumnType.Enum,
                false,
                false,
            ),
        ];
    }

    addNewPersonalProtectiveEquipment() {
        if (this.personalProtectiveEquipmentFC.value?.value) {
            this.syncForm?.push(
                this.fb.group({
                    title: [this.personalProtectiveEquipmentFC.value?.value],
                }),
            );
            // remove the ppe added from the selection options list
            this.ppeOptions = this.ppeOptions.filter(
                (option) =>
                    option.value !==
                    this.personalProtectiveEquipmentFC.value?.value,
            );
            this.refresh();
            this.personalProtectiveEquipmentFC.reset();
        }
    }

    mapPersonalProtectiveEquipment(h: PersonalProtectiveEquipment) {
        this.syncForm?.push(
            this.fb.group({
                title: [h.title],
            }),
        );
        // remove the ppe added from the selection options list
        this.ppeOptions = this.ppeOptions.filter(
            (option) => option.value !== h.title,
        );
    }

    removePersonalProtectiveEquipment(h: PersonalProtectiveEquipment) {
        const index = (<PersonalProtectiveEquipment[]>(
            this.syncForm?.value
        ))?.findIndex((x) => x.title == h.title);
        if (index != null && index >= 0) this.syncForm?.removeAt(index);
        // Add the removed ppe back to the selection options list
        this.ppeOptions.push({
            label: PersonalProtectiveEquipments[
                h.title as keyof typeof PersonalProtectiveEquipments
            ],
            value: h.title,
        });
    }

    refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }
}
