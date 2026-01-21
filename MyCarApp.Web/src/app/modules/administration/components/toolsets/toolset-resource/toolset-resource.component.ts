import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { Component, OnDestroy } from '@angular/core';
import {
    FormArray,
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { ProfitCenterService } from '@app/shared/services/profit-center/profit-center.service';
import { Observable, of, Subject, takeUntil } from 'rxjs';
import { InputSwitchModule } from 'primeng/inputswitch';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { SelectInputTemplates } from '@app/shared/components/select-inputs/models/select.model';
import { stepToolTypeOptions } from '@app/modules/campaign-steps/enums/step-tool/step-tool-type.enum';
import { ISelectItem } from '@app/shared/components/table/models/table';
import { CommonModule } from '@angular/common';
import { Toolset } from '@app/modules/administration/models/toolset/toolset.model';
import { ToolsetToolCollectionComponent } from '@modules/administration/components/toolsets/toolset-tool-collection/toolset-tool-collection.component';
import { ToolsetService } from '@app/modules/administration/services/toolset/toolset.service';
import { ActivatedRoute, Params } from '@angular/router';
import { Tool } from '@app/modules/administration/models/tool/tool.model';
import { toolStatusOptions } from '@app/modules/administration/enums/tool-status.enum';

@Component({
    selector: 'rework-toolset-resource',
    standalone: true,
    imports: [
        ContentWrapperComponent,
        ReactiveFormsModule,
        MenuComponent,
        TextInputComponent,
        CommonModule,
        ReactiveFormsModule,
        AutoCompleteInputComponent,
        TextInputComponent,
        SelectInputComponent,
        InputSwitchModule,
        ToolsetToolCollectionComponent,
    ],
    templateUrl: './toolset-resource.component.html',
    styleUrl: './toolset-resource.component.scss',
})
export class ToolsetResourceComponent implements OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    toolsFA: FormArray = this.fb.array([], Validators.required);
    form: FormGroup = this.fb.group({
        profitCenter: [undefined, Validators.required],
        workplace: [undefined],
        name: [undefined, Validators.required], // ToolType
        serialNumber: [undefined, Validators.required],
        internalIdentifier: [{ value: '', disabled: true }],
        customTool: [''],
        status: [undefined, Validators.required],
        remarks: [''],
        tools: [[], Validators.required],
    });
    get canSave(): boolean {
        return (
            this.form.valid &&
            this.form.dirty &&
            this.form.controls['tools'].value.length > 0
        );
    }
    workplaces$!: Observable<any[]>;
    destroy$: Subject<boolean> = new Subject<boolean>();
    toolset!: Toolset;

    // Tool name options derived from StepToolType enum
    toolNameOptions = stepToolTypeOptions.map((o) => ({
        label: o.label,
        value: o.value,
    }));
    selectionTemplate = SelectInputTemplates;

    toolStatusOptions: ISelectItem[] = toolStatusOptions;

    toolsetMenuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            click: () => this.save(),
            disabled: () => !this.canSave,
        },
    ];
    toolsetId: any;

    constructor(
        private fb: FormBuilder,
        public profitCenterService: ProfitCenterService,
        public toolsetService: ToolsetService,
        private activatedRoute: ActivatedRoute,
    ) {
        this.activatedRoute.params
            .pipe(takeUntil(this.destroy$))
            .subscribe((params: Params) => {
                this.toolsetId = params['id'];
                if (this.toolsetId) {
                    this.getToolById(this.toolsetId);
                }
            });
    }
    get f() {
        return this.form.controls;
    }
    getToolById(id: number) {
        this.toolsetService
            .getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe((toolset) => {
                this.toolset = toolset;
                this.mapToForm();
            });
    }
    private mapToForm() {
        this.form.patchValue({
            profitCenter: this.toolset.profitCenter,
            workplace: this.toolset.workplace,
            name: this.toolset.name,
            serialNumber: this.toolset.serialNumber,
            internalIdentifier: this.toolset.internalIdentifier,
            status: {
                label: this.toolset.status,
                value: this.toolset.status,
            },
            remarks: this.toolset.remarks,
            tools: this.toolset.tools,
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
                workplaceId: formData.workplace?.id ?? undefined,
                serialNumber: formData.serialNumber,
                name: formData.name,
                remarks: formData.remarks,
                status: formData.status.value,
                toolIds: this.mapTools(),
            };
            if (this.toolset?.id) {
                this.toolsetService
                    .update(data, this.toolset?.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {});

                return;
            }
            this.toolsetService
                .create(data)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    this.form.reset();
                });
            return;
        }
    }

    mapTools() {
        const value = this.form.value.tools ?? [];
        let deps: Tool[] = [];
        // If the value is the same as the tool(FormArray not touched), we map it to an array of tool objects
        if (value === this.toolset?.tools) {
            deps = value.map((t: Tool) => t.id);

            return deps;
        }
        return value;
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
