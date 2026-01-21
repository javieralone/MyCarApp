import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import {
    Toolset,
    ToolsetUpdate,
} from '@app/modules/administration/models/toolset/toolset.model';

@Injectable({
    providedIn: 'root',
})
export class ToolsetService extends BaseService<
    Toolset,
    ToolsetUpdate,
    ToolsetUpdate
> {
    constructor(injector: Injector) {
        super(injector, {
            name: 'ToolSets',
            path: '/ToolSets',
            entityType: 'Toolset',
            labels: {
                none: 'Toolset',
                singular: 'Toolset',
                plural: 'ToolSets',
            },
        });
    }
}
