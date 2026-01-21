import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
    ControlContainer,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
} from '@angular/forms';

import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DropdownModule } from 'primeng/dropdown';

import { TagModule } from 'primeng/tag';

import { InputSwitchModule } from 'primeng/inputswitch';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';

@Component({
    selector: 'rework-step-resource',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        DropdownModule,
        TextInputComponent,
        TagModule,
        InputSwitchModule,
        AutoCompleteInputComponent,
    ],
    templateUrl: './step-resource.component.html',
    styleUrl: './step-resource.component.scss',
})
export class StepResourceComponent {
    // CONVENIENCE GETTERS
    get form(): FormGroup {
        return this.controlContainer.control as FormGroup;
    }
    defaultTranslation = DEFAULT_TRANSLATION;
    textInputTemplates: typeof TextInputTemplates = TextInputTemplates;

    constructor(
        private controlContainer: ControlContainer,
        public stepService: StepService,
    ) {}
}
