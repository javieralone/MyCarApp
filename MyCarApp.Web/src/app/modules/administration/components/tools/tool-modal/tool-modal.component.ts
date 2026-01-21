import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { ProfitCenterService } from '@app/shared/services/profit-center/profit-center.service';
import { Observable, of, Subject, takeUntil } from 'rxjs';
import { InputSwitchModule } from 'primeng/inputswitch';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { SelectInputTemplates } from '@app/shared/components/select-inputs/models/select.model';
import { stepToolTypeOptions } from '@app/modules/campaign-steps/enums/step-tool/step-tool-type.enum';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { ISelectItem } from '@app/shared/components/table/models/table';
import { Tool } from '@app/modules/administration/models/tool/tool.model';
import { ToolService } from '@app/modules/administration/services/tool/tool.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { toolStatusOptions } from '@app/modules/administration/enums/tool-status.enum';

@Component({
    selector: 'rework-tool-modal',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        AutoCompleteInputComponent,
        TextInputComponent,
        SelectInputComponent,
        InputSwitchModule,
        DialogWrapperComponent,
    ],
    templateUrl: './tool-modal.component.html',
    styleUrl: './tool-modal.component.scss',
})
export class ToolModalComponent implements OnDestroy {
    get canSave() {
        return this.form.valid && this.form.dirty && this.form.touched;
    }
    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        profitCenter: [undefined, Validators.required],
        workplace: [undefined],
        name: [undefined, Validators.required], // ToolType
        serialNumber: [undefined, Validators.required],
        internalIdentifier: [{ value: '', disabled: true }],
        customTool: [''],
        status: [undefined, Validators.required],
        remarks: [''],
    });
    workplaces$!: Observable<any[]>;
    destroy$: Subject<boolean> = new Subject<boolean>();
    tool!: Tool;
    isUpdated!: boolean;

    // Tool name options derived from StepToolType enum
    toolNameOptions = stepToolTypeOptions.map((o) => ({
        label: o.label,
        value: o.value,
    }));
    selectionTemplate = SelectInputTemplates;

    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
        },
    ];
    toolStatusOptions: ISelectItem[] = toolStatusOptions;
    constructor(
        private fb: FormBuilder,
        public profitCenterService: ProfitCenterService,
        public toolService: ToolService,
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
    ) {
        const tool = config.data.resource;
        if (tool?.id) {
            this.getToolById(tool.id);
        }
    }
    get f() {
        return this.form.controls;
    }
    getToolById(id: number) {
        this.toolService
            .getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe((tool) => {
                this.tool = tool;
                this.mapToForm();
            });
    }
    private mapToForm() {
        this.form.patchValue({
            profitCenter: this.tool.profitCenter,
            workplace: this.tool.workplace,
            name: {
                label: this.tool.name,
                value: this.tool.name,
            },
            serialNumber: this.tool.serialNumber,
            internalIdentifier: this.tool.internalIdentifier,
            customTool: this.tool.customTool,
            status: {
                label: this.tool.status,
                value: this.tool.status,
            },
            remarks: this.tool.remarks,
        });
    }

    getWorkplaces(filter: any) {
        const profitCenter = this.f['profitCenter']?.value;
        this.workplaces$ =
            profitCenter && profitCenter.id
                ? this.profitCenterService
                      .getWorkplacesByProfitCenter(
                          profitCenter.id,
                          filter.query,
                      )
                      .pipe(takeUntil(this.destroy$))
                : of([]);
    }

    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const data: any = {
                profitCenterId: formData.profitCenter?.id,
                workplaceId: formData.workplace?.id,
                serialNumber: formData.serialNumber,
                name: formData.name.value,
                customTool: formData.customTool,
                remarks: formData.remarks ?? '',
                status: formData.status.value,
            };
            if (this.tool?.id) {
                this.toolService
                    .update(data, this.tool?.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.isUpdated = true;
                        this.onClose();
                    });

                return;
            }
            this.toolService
                .create(data)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    this.isUpdated = true;
                    this.form.reset();
                    this.form.controls['internalIdentifier'].disable();
                });
            return;
        }
    }
    onClose() {
        this.dialogRef.close(this.isUpdated ?? undefined);
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
