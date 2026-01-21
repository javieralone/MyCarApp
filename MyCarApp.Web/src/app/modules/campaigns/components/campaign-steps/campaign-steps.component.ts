import { Component, Input } from '@angular/core';
import { StepCollectionComponent } from '@app/modules/campaign-steps/components/steps/step-collection/step-collection.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Component({
    selector: 'rework-campaign-rework-steps',
    standalone: true,
    imports: [StepCollectionComponent],
    templateUrl: './campaign-steps.component.html',
    styleUrl: './campaign-steps.component.scss',
})
export class CampaignStepsComponent {
    @Input() campaignId!: string;
    defaultTranslation = DEFAULT_TRANSLATION;
    constructor() {}
}
