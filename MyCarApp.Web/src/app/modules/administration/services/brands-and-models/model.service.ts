import { BrandService } from './brand.service';
import { BaseService } from '@app/core/services/base/service-base';
import { Injectable, Injector } from '@angular/core';
import {
    Model,
    ModelUpdate,
} from '@app/modules/administration/models/brands-and-models/model.model';
import { AppConfig } from '@app/app.config';

@Injectable({
    providedIn: 'root',
})
export class ModelService extends BaseService<Model, ModelUpdate, ModelUpdate> {
    override get endpointUrl(): string {
        return (
            AppConfig.apiUrl +
            '/Brands/' +
            this.brandService.currentBrandId +
            this.options.path
        );
    }

    constructor(
        injector: Injector,
        private brandService: BrandService,
    ) {
        super(injector, {
            name: 'Models',
            path: '/Models',
            entityType: 'Model',
            labels: {
                none: 'Model',
                singular: 'Model',
                plural: 'Models',
            },
        });
    }
}
