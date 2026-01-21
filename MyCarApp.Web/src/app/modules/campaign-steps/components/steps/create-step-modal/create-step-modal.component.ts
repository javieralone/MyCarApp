import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { Component, OnDestroy } from '@angular/core';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { defaultsDeep } from 'lodash';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { StepResourceComponent } from '@app/modules/campaign-steps/components/steps/step-resource/step-resource.component';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import {
    MenuItem,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'rework-create-campaign-rework-step-modal',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        StepResourceComponent,
        ReactiveFormsModule,
        FormsModule,
    ],
    templateUrl: './create-step-modal.component.html',
    styleUrl: './create-step-modal.component.scss',
})
export class CreateStepModalComponent implements OnDestroy {
    campaignId!: string;
    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        title: [undefined, Validators.required],
        isActive: [true, Validators.required],
        stepType: [undefined, Validators.required],
        seconds: [undefined, Validators.required],
        comments: [undefined],
        cautionsRemarks: [undefined],
    });
    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.form.valid,
        },
    ];

    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private fb: FormBuilder,
        private stepService: StepService,
    ) {
        this.campaignId = defaultsDeep(config.data.resource, this.campaignId);
    }

    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const campaignResource: any = {
                campaignId: this.campaignId,
                title: formData.title,
                stepType: formData.stepType.id,
                comments: formData.comments,
                cautionsRemarks: formData.cautionsRemarks,
                seconds: formData.seconds,
                isActive: formData.isActive,
            };
            if (this.campaignId) {
                this.stepService
                    .create(campaignResource)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.resetForm();
                        this.onClose(true);
                    });
                return;
            }
        }
    }

    private resetForm() {
        this.form.reset();
    }
    private onClose(value?: boolean) {
        this.dialogRef.close(value ?? undefined);
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
