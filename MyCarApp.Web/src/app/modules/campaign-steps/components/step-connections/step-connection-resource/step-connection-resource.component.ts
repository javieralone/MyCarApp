import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ControlContainer,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
} from '@angular/forms';

import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DropdownModule } from 'primeng/dropdown';

import { TagModule } from 'primeng/tag';

import { InputSwitchModule } from 'primeng/inputswitch';

import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { ISelectItem } from '@app/shared/components/table/models/table';
import { stepConnectionUnitOptions } from '@app/modules/campaign-steps/enums/step-connection/connection-unit.enum';
import { stepConnectionTypeOptions } from '@app/modules/campaign-steps/enums/step-connection/connection-type.enum';
import { connectionTorqueUnitOptions } from '@app/modules/campaign-steps/enums/step-connection/connection-torque-unit';
import { connectionDimensionUnitOptions } from '@app/modules/campaign-steps/enums/step-connection/connection-dimension-unit';
import { FieldsetModule } from 'primeng/fieldset';

@Component({
    selector: 'rework-step-connection-resource',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        DropdownModule,
        TextInputComponent,
        SelectInputComponent,
        TagModule,
        InputSwitchModule,
        DropdownModule,
        FieldsetModule,
    ],
    templateUrl: './step-connection-resource.component.html',
    styleUrl: './step-connection-resource.component.scss',
})
export class StepConnectionResourceComponent {
    stepConnectionUnitOptions: Array<ISelectItem> = stepConnectionUnitOptions;
    stepConnectionTypeOptions: Array<ISelectItem> = stepConnectionTypeOptions;
    connectionTorqueUnitOptions: Array<ISelectItem> =
        connectionTorqueUnitOptions;
    connectionDimensionUnitOptions: Array<ISelectItem> =
        connectionDimensionUnitOptions;
    defaultTranslation = DEFAULT_TRANSLATION;

    // CONVENIENCE GETTERS
    get form(): FormGroup {
        return this.controlContainer.control as FormGroup;
    }

    constructor(private controlContainer: ControlContainer) {}
}
