import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import { Tool, ToolUpdate, ToolListRequest } from '@app/modules/administration/models/tool/tool.model';
import { Observable, catchError, throwError } from 'rxjs';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Injectable({
    providedIn: 'root',
})
export class ToolService extends BaseService<Tool, ToolUpdate, ToolUpdate> {
    constructor(injector: Injector) {
        super(injector, {
            name: 'Tools',
            path: '/Tools',
            entityType: 'Tool',
            labels: {
                none: 'Tool',
                singular: 'Tool',
                plural: 'Tools',
            },
        });
    }

    /* Gets a filtered list of tools*/
    public getToolsList(request: ToolListRequest): Observable<Tool[]> {
        return this.http
            .post<Tool[]>(this.endpointUrl + '/List', request)
            .pipe(
                catchError((error) => {
                    this.notificationService.showError(
                        $localize`:@@messages.OopsSomethingWentWrongFetchingTheResource:${DEFAULT_TRANSLATION.messagesOopsSomethingWentWrongFetchingTheResource}`,
                    );
                    return throwError(
                        () =>
                            new Error(
                                `Error Code: ${error.status}\nMessage: ${error.message}`,
                            ),
                    );
                }),
            );
    }


}
