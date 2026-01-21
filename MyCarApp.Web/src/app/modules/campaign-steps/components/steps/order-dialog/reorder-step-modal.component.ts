import { Component, OnDestroy } from '@angular/core';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import {
    MenuItem,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { Subject, takeUntil } from 'rxjs';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
    selector: 'rework-reorder-step-modal',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        ReactiveFormsModule,
        FormsModule,
        InputNumberModule,
    ],
    templateUrl: './reorder-step-modal.component.html',
    styleUrl: './reorder-step-modal.component.scss',
})
export class ReorderStepModalComponent implements OnDestroy {
    campaignStepId!: string;
    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        orderInput: [undefined, Validators.required],
    });
    message = $localize`:@@messages.areYouSureThatYouWantToReorderThisStep: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToReorderThisStep}`;
    label = $localize`:@@actions.search:${DEFAULT_TRANSLATION.actions.reorder}`;

    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private fb: FormBuilder,
        private stepService: StepService,
    ) {
        this.campaignStepId = config.data.campaignStepId || this.campaignStepId;
    }
    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            click: () => this.save(),
            tooltip: '',
            label: $localize`:@@actions.reorder: ${DEFAULT_TRANSLATION.actions.reorder}`,
            disabled: () => !this.form.valid,
        },
    ];
    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();

            this.stepService
                .order(this.campaignStepId, formData.orderInput)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    this.onClose(true);
                });
            return;
        }
    }

    private cancelForm() {
        this.onClose(false);
    }
    private onClose(value?: boolean) {
        this.dialogRef.close(value ?? undefined);
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
