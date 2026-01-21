import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

import { takeUntil } from 'rxjs/internal/operators/takeUntil';
import { Subject } from 'rxjs/internal/Subject';
import { ModelService } from '@app/modules/administration/services/brands-and-models/model.service';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { Model } from '@app/modules/administration/models/brands-and-models/model.model';

@Component({
    selector: 'rework-model-modal',
    standalone: true,
    imports: [DialogWrapperComponent, ReactiveFormsModule, TextInputComponent],
    templateUrl: './model-modal.component.html',
    styleUrl: './model-modal.component.scss',
})
export class ModelModalComponent {
    get canSave(): boolean {
        return (
            this.modelNameFc.valid &&
            this.modelNameFc.dirty &&
            this.modelNameFc.value.trim() !== this.model?.name
        );
    }
    defaultTranslation = DEFAULT_TRANSLATION;
    modelNameFc: FormControl = new FormControl(undefined, Validators.required);
    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
        },
    ];

    private destroy$: Subject<boolean> = new Subject<boolean>();
    private model!: Model;
    constructor(
        private modelService: ModelService,
        public ref: DynamicDialogRef,
        public config: DynamicDialogConfig,
    ) {
        this.model = config.data.resource;
        if (this.model?.id) {
            this.modelNameFc.patchValue(this.model.name);
        }
    }
    private save() {
        if (this.modelNameFc.valid) {
            if (this.model?.id) {
                this.modelService
                    .update({ name: this.modelNameFc.value }, this.model.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.onClose(true);
                    });

                return;
            }
        }
    }
    private onClose(value?: boolean) {
        this.ref.close(value ?? undefined);
    }
}
