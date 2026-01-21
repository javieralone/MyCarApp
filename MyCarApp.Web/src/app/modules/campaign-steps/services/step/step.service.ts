import { AppConfig } from '@app/app.config';
import { BaseService } from '@app/core/services/base/service-base';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import { Injectable, Injector } from '@angular/core';
import {
    Step,
    StepUpdate,
} from '@app/modules/campaign-steps/models/step/step.model';
import {
    BaseResponse,
    SearchResponse,
} from '@app/core/models/base/base-resource';
import { FileService } from '@app/shared/components/file-picker/services/file.service';
import { HttpEvent } from '@angular/common/http';
import {
    FileDetails,
    FileUpdate,
} from '@app/shared/components/file-picker/models/file.model';
import { StepFile } from '@modules/campaign-steps/models/step/step-file.model';

@Injectable({
    providedIn: 'root',
})
export class StepService extends BaseService<Step, StepUpdate, StepUpdate> {
    public _currentStepId$: BehaviorSubject<string | undefined> =
        new BehaviorSubject<string | undefined>(undefined);

    public _stepIds$: BehaviorSubject<string[]> = new BehaviorSubject<string[]>(
        this.getStoredStepIds(),
    );

    get currentStepId$() {
        return this._currentStepId$.asObservable();
    }

    get stepIds$() {
        return this._stepIds$.asObservable();
    }

    get stepIds() {
        return this._stepIds$.value;
    }

    get currentStepId(): string | undefined {
        return this._currentStepId$.value;
    }

    setCurrentCampaignId(id: string) {
        this._currentStepId$.next(id);
    }
    public _currentStep$: BehaviorSubject<Step | undefined> =
        new BehaviorSubject<Step | undefined>(undefined);

    get currentStep$(): Observable<Step | undefined> {
        return this._currentStep$.asObservable();
    }
    get currentStep(): Step | undefined {
        return this._currentStep$.value;
    }
    constructor(
        injector: Injector,
        private campaignService: CampaignService,
        private fileService: FileService,
    ) {
        super(injector, {
            name: 'Steps',
            path: '/Steps',
            entityType: 'step',
            labels: {
                none: 'Step',
                singular: 'Step',
                plural: 'Steps',
            },
        });
    }

    private getStoredStepIds(): string[] {
        const storedIds = localStorage.getItem('listStepIds');
        return storedIds ? JSON.parse(storedIds) : [];
    }

    private storeStepIds(ids: string[]): void {
        localStorage.setItem('listStepIds', JSON.stringify(ids));
    }
    /**
     * Retrieves a resource by its id.
     *
     * @param id of the resource.
     */
    override getById(
        id: string,
        queryParams?: { [key: string]: string },
    ): Observable<Step> {
        const options: { [param: string]: { [key: string]: string } } = {};
        if (queryParams) {
            options['param'] = queryParams;
        }
        return this.get(this.endpointUrl + '/' + id, options).pipe(
            // handle success
            tap((res) => {
                this._currentStep$.next(res);
            }),
            // handle error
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
        ) as Observable<Step>;
    }
    override getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<Step>> {
        const url =
            AppConfig.apiUrl +
            '/Campaigns/' +
            this.campaignService.currentCampaignId +
            '/Steps/Search';
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<Step>> = this.http.post<
            SearchResponse<Step>
        >(url, requestOptions);

        return observable.pipe(
            tap((response: SearchResponse<Step>) => {
                const stepIds = response.results.map((step: Step) => step.id);
                this._stepIds$.next(stepIds);
                this.storeStepIds(stepIds);
            }),
        );
    }

    /**
     * Copy steps
     * @param stepIds
     * @returns
     */
    public copy(stepIds: string[]): Observable<void> {
        const url =
            AppConfig.apiUrl +
            '/Campaigns/' +
            this.campaignService.currentCampaignId +
            '/Steps/copy';
        return this.http
            .post<void>(url, {
                stepIds: stepIds,
            })
            .pipe(
                // handle success
                tap(() => {
                    this.notificationService.showSuccess(
                        $localize`:@@messages.successfullyCopied:${DEFAULT_TRANSLATION.messages.successfullyCopied}`,
                    );
                }),
                // handle error
                catchError((error) => {
                    this.notificationService.showError(
                        $localize`:@@messages.errorOnCopy:${DEFAULT_TRANSLATION.messages.errorOnCopy}`,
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
    public updateStepNotes(notes: string): Observable<void> {
        return this.http
            .put<void>(this.endpointUrl + '/' + this.currentStepId + '/Notes', {
                notes: notes,
            })

            .pipe(
                // handle success
                tap(() => {
                    this.notificationService.showSuccess(
                        $localize`:@@messages.successfullyUpdated:${DEFAULT_TRANSLATION.messages.successfullyUpdated}`,
                    );
                }),
                // handle error
                catchError((error) => {
                    this.notificationService.showError(
                        $localize`:@@messages.errorOnUpdate:${DEFAULT_TRANSLATION.messages.errorOnUpdate}`,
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

    public getStepNotes(): Observable<{ notes: string }> {
        const url = this.endpointUrl + '/' + this.currentStepId + '/notes';
        return this.http.get<{ notes: string }>(url).pipe(
            catchError((error) => {
                this.notificationService.showError(
                    $localize`:@@messages.errorOnGet:${DEFAULT_TRANSLATION.messages.errorOnGet}`,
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

    override getFilteredList(): Observable<Step[]> {
        const url = this.endpointUrl + '/Types';
        return this.http.get<Step[]>(url);
    }

    // get step file details List
    getStepFiles(stepId: string): Observable<FileDetails[]> {
        const url = this.endpointUrl + '/' + stepId + '/Files';
        return this.fileService.getFileDetails(url);
    }

    // upload step files
    uploadStepFiles(
        stepId: string,
        file: File,
    ): Observable<HttpEvent<BaseResponse>> {
        const url = this.endpointUrl + '/' + stepId + '/Files';
        return this.fileService.upload(file, url);
    }

    // delete step files
    deleteStepFiles(stepId: string, fileId: string): Observable<any> {
        const url = this.endpointUrl + '/' + stepId + '/Files/' + fileId;
        return this.fileService.delete(url);
    }

    // download step files
    downloadStepFiles(
        stepId: string,
        stepFile: StepFile,
    ): Observable<Blob | undefined> {
        const file: FileUpdate = {
            filename: stepFile.fileName,
            extension: '',
        };
        const url =
            this.endpointUrl +
            '/' +
            stepId +
            '/Files/' +
            stepFile.id +
            '/download';

        return this.fileService.downloadFile(file, url);
    }
    public orderMediaFile(
        stepId: string,
        fileId: string,
        order: number,
    ): Observable<void> {
        const url =
            this.endpointUrl + '/' + stepId + '/Files/' + fileId + '/order';

        return this.http
            .put<void>(url, {
                order: order,
            })
            .pipe(
                // handle success
                tap(() => {
                    this.notificationService.showSuccess(
                        $localize`:@@messages.successfullyReordered:${DEFAULT_TRANSLATION.messages.successfullyReordered}`,
                    );
                }),
                // handle error
                catchError((error) => {
                    this.notificationService.showError(
                        $localize`:@@messages.errorOnReorder:${DEFAULT_TRANSLATION.messages.errorOnReorder}`,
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
