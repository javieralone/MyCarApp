import { Campaign } from '@app/modules/campaigns/models/campaign.model';
import { Component } from '@angular/core';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { CampaignResourceComponent } from '@app/modules/campaigns/components/campaign-resource/campaign-resource.component';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { defaultsDeep } from 'lodash';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'rework-create-campaign-modal',
    standalone: true,
    imports: [CommonModule, DialogWrapperComponent, CampaignResourceComponent],
    templateUrl: './create-campaign-modal.component.html',
    styleUrl: './create-campaign-modal.component.scss',
})
export class CreateCampaignModalComponent {
    campaign: Campaign | undefined;
    defaultTranslation = DEFAULT_TRANSLATION;
    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
    ) {
        this.campaign = defaultsDeep(config.data.resource, this.campaign);
    }
    onClose(value?: boolean) {
        this.dialogRef.close(value ?? undefined);
    }
}
