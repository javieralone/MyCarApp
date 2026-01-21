import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    FormsModule,
    Validators,
} from '@angular/forms';
import { StepResourceComponent } from '@app/modules/campaign-steps/components/steps/step-resource/step-resource.component';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import {
    Step,
    StepUpdate,
} from '@app/modules/campaign-steps/models/step/step.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { Subject, takeUntil } from 'rxjs';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';

@Component({
    selector: 'rework-step-general-information',
    standalone: true,
    imports: [
        StepResourceComponent,
        ReactiveFormsModule,
        FormsModule,
        MenuComponent,
    ],
    templateUrl: './step-general-information.component.html',
    styleUrl: './step-general-information.component.scss',
})
export class StepGeneralInformationComponent {
    step!: Step;

    @Input() set resource(step: Step | undefined) {
        if (step) {
            this.step = step;
            this.mapToForm();
        }
    }
    @Output() resourceTitleChanged: EventEmitter<string> =
        new EventEmitter<string>();

    public get canSave(): boolean {
        return this.form.valid && this.form.dirty;
    }
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    @Output() stepSaved = new EventEmitter<boolean>(false);

    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        title: [undefined, Validators.required],
        isActive: [true, Validators.required],
        stepType: [undefined, Validators.required],
        seconds: [undefined, Validators.required],
        comments: [undefined],
        cautionsRemarks: [undefined],
    });
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private fb: FormBuilder,
        public stepService: StepService,
    ) {}

    save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const stepResource: StepUpdate = {
                campaignId: this.step?.campaignId,
                title: formData.title,
                stepType: formData.stepType.id,
                comments: formData.comments,
                cautionsRemarks: formData.cautionsRemarks,
                seconds: formData.seconds,
                isActive: formData.isActive,
            };

            if (this.step.id) {
                this.stepService
                    .update(stepResource, this.step.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.stepSaved.emit(true);
                        if (stepResource.title !== this.step.title) {
                            this.resourceTitleChanged.emit(stepResource.title);
                        }
                    });
                return;
            }
        }
    }
    mapToForm() {
        this.form = this.fb.group({
            title: [
                {
                    value: this.step ? this.step.title : undefined,
                    disabled: this.step?.isCampaignLocked ?? false,
                },
                Validators.required,
            ],
            isActive: [
                {
                    value: this.step ? this.step.isActive : true,
                    disabled: this.step?.isCampaignLocked ?? false,
                },
                Validators.required,
            ],
            stepType: [
                {
                    value: this.step ? this.step.stepType : undefined,
                    disabled: this.step?.isCampaignLocked ?? false,
                },
                Validators.required,
            ],
            seconds: [
                {
                    value: this.step ? this.step.seconds : undefined,
                    disabled: this.step?.isCampaignLocked ?? false,
                },
                Validators.required,
            ],
            comments: [
                {
                    value: this.step ? this.step.comments : undefined,
                    disabled: this.step?.isCampaignLocked ?? false,
                },
            ],
            cautionsRemarks: [
                {
                    value: this.step ? this.step.cautionsRemarks : undefined,
                    disabled: this.step?.isCampaignLocked ?? false,
                },
            ],
        });
    }
}
