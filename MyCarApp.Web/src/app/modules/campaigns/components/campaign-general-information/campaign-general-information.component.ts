import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CampaignResourceComponent } from '@app/modules/campaigns/components/campaign-resource/campaign-resource.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Component({
    selector: 'rework-campaign-general-information',
    standalone: true,
    imports: [CampaignResourceComponent],
    templateUrl: './campaign-general-information.component.html',
    styleUrl: './campaign-general-information.component.scss',
})
export class CampaignGeneralInformationComponent {
    @Output() campaignSaved: EventEmitter<void> = new EventEmitter<void>();

    @Input() campaignId!: string;
    defaultTranslation = DEFAULT_TRANSLATION;
    constructor() {}
}
