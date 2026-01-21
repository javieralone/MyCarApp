import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import {
    Campaign,
    CampaignUpdate,
} from '@app/modules/campaigns/models/campaign.model';
import { ProjectService } from '@app/modules/projects/services/project.service';
import { AppConfig } from '@app/app.config';
import { BehaviorSubject, catchError, tap, throwError } from 'rxjs';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import {
    BaseResponse,
    SearchResponse,
} from '@app/core/models/base/base-resource';
import { Observable } from 'rxjs';
import { CampaignFile } from '@app/modules/campaigns/models/campaign-file.model';
import {
    FileDetails,
    FileUpdate,
} from '@app/shared/components/file-picker/models/file.model';
import { FileService } from '@app/shared/components/file-picker/services/file.service';
import { HttpEvent } from '@angular/common/http';
import { CampaignStepsSummary } from '@modules/campaigns/models/Campaign-steps-summary.model';

@Injectable({
    providedIn: 'root',
})
export class CampaignService extends BaseService<
    Campaign,
    CampaignUpdate,
    CampaignUpdate
> {
    public _currentCampaignId$: BehaviorSubject<string | undefined> =
        new BehaviorSubject<string | undefined>(undefined);

    get currentCampaignId$() {
        return this._currentCampaignId$.asObservable();
    }

    get currentCampaignId(): string | undefined {
        return this._currentCampaignId$.value;
    }

    setCurrentCampaignId(id: string) {
        this._currentCampaignId$.next(id);
    }
    public _currentCampaign$: BehaviorSubject<Campaign | undefined> =
        new BehaviorSubject<Campaign | undefined>(undefined);

    get currentCampaign$(): Observable<Campaign | undefined> {
        return this._currentCampaign$.asObservable();
    }
    get currentCampaign(): Campaign | undefined {
        return this._currentCampaign$.value;
    }
    override get endpointUrl(): string {
        return this._endpointUrl ?? AppConfig.apiUrl + this.options.path;
    }

    constructor(
        injector: Injector,
        private projectService: ProjectService,
        private fileService: FileService,
    ) {
        super(injector, {
            name: 'Campaigns',
            path: '/Campaigns',
            entityType: 'campaign',
            labels: {
                none: 'Campaign',
                singular: 'Campaign',
                plural: 'Campaigns',
            },
        });
    }

    public rejectCampaign(id: Campaign['id']): Observable<void> {
        return this.http
            .put<void>(this.endpointUrl + '/' + id + '/Reject', null)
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

    public reopenCampaign(id: Campaign['id']): Observable<void> {
        return this.http
            .put<void>(this.endpointUrl + '/' + id + '/Reopen', null)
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
    public lockCampaign(id: Campaign['id']): Observable<{ isLocked: boolean }> {
        return this.http
            .put<{
                isLocked: boolean;
            }>(this.endpointUrl + '/' + id + '/lock', null)
            .pipe(
                // handle success
                tap((response) => {
                    if (response.isLocked) {
                        this.notificationService.showSuccess(
                            $localize`:@@messages.successfullyUpdated:${DEFAULT_TRANSLATION.messages.successfullyUpdated}`,
                        );
                    } else {
                        this.notificationService.showError(
                            $localize`:@@messages.errorOnLockCampaign:${DEFAULT_TRANSLATION.messages.errorOnLockCampaign}`,
                        );
                    }
                    this._currentCampaign$.next({
                        ...this.currentCampaign,
                        isLocked: response.isLocked,
                    } as Campaign);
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
    public unlockCampaign(
        id: Campaign['id'],
    ): Observable<{ isLocked: boolean }> {
        return this.http
            .put<{
                isLocked: boolean;
            }>(this.endpointUrl + '/' + id + '/unlock', null)
            .pipe(
                // handle success
                tap((response) => {
                    if (!response.isLocked) {
                        this.notificationService.showSuccess(
                            $localize`:@@messages.successfullyUpdated:${DEFAULT_TRANSLATION.messages.successfullyUpdated}`,
                        );
                    } else {
                        this.notificationService.showError(
                            $localize`:@@messages.errorOnUnlockCampaign:${DEFAULT_TRANSLATION.messages.errorOnUnlockCampaign}`,
                        );
                    }
                    this._currentCampaign$.next({
                        ...this.currentCampaign,
                        isLocked: response.isLocked,
                    } as Campaign);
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

    activateCampaign(id: Campaign['id']): Observable<void> {
        return this.http
            .put<void>(this.endpointUrl + '/' + id + '/activate', null)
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
    closeCampaign(id: Campaign['id']): Observable<void> {
        return this.http
            .put<void>(this.endpointUrl + '/' + id + '/close', null)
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
    createRevision(id: Campaign['id']): Observable<BaseResponse> {
        return this.http
            .put<BaseResponse>(this.endpointUrl + '/' + id + '/revision', null)
            .pipe(
                // handle success
                tap(() => {
                    this.notificationService.showSuccess(
                        $localize`:@@messages.messages.revisionSuccessfullyCreated:${DEFAULT_TRANSLATION.messages.revisionSuccessfullyCreated}`,
                    );
                }),
                // handle error
                catchError((error) => {
                    error.status === 409
                        ? this.notificationService.showError(
                              $localize`:@@messages.revisionAlreadyCreatedConflict:${DEFAULT_TRANSLATION.messages.revisionAlreadyCreatedConflict}`,
                          )
                        : this.notificationService.showError(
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
    /**
     * Retrieves a resource by its id.
     *
     * @param id of the resource.
     */
    override getById(
        id: string,
        queryParams?: { [key: string]: string },
    ): Observable<Campaign> {
        const options: { [param: string]: { [key: string]: string } } = {};
        if (queryParams) {
            options['param'] = queryParams;
        }
        return this.get(this.endpointUrl + '/' + id, options).pipe(
            // handle success
            tap((res) => {
                this._currentCampaign$.next(res);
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
        ) as Observable<Campaign>;
    }
    override getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<any>> {
        const url =
            AppConfig.apiUrl +
            '/Projects/' +
            this.projectService.currentProjectId +
            '/Campaigns/Search';
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<any>> = this.http.post<
            SearchResponse<any>
        >(url, requestOptions);
        return observable;
    }
    // getSummaryCollections
    getSummaryCollections(): Observable<CampaignStepsSummary> {
        const url =
            this.endpointUrl + '/' + this.currentCampaignId + '/Summary';
        const observable: Observable<CampaignStepsSummary> =
            this.http.get<CampaignStepsSummary>(url);
        return observable;
    }

    // get campaign file details List
    getCampaignFiles(campaignId: string): Observable<FileDetails[]> {
        const url = this.endpointUrl + '/' + campaignId + '/Files';
        return this.fileService.getFileDetails(url);
    }

    // upload campaign files
    uploadCampaignFiles(
        campaignId: string,
        file: File,
    ): Observable<HttpEvent<BaseResponse>> {
        const url = this.endpointUrl + '/' + campaignId + '/Files';
        return this.fileService.upload(file, url);
    }

    // delete campaign files
    deleteCampaignFiles(campaignId: string, fileId: string): Observable<any> {
        const url = this.endpointUrl + '/' + campaignId + '/Files/' + fileId;
        return this.fileService.delete(url);
    }

    // download campaign files
    downloadCampaignFiles(
        campaignId: string,
        campaignFile: CampaignFile,
    ): Observable<Blob | undefined> {
        const file: FileUpdate = {
            filename: campaignFile.fileName,
            extension: '',
        };
        const url =
            this.endpointUrl +
            '/' +
            campaignId +
            '/Files/' +
            campaignFile.id +
            '/download';

        return this.fileService.downloadFile(file, url);
    }

    /** Downloads the campaign steps summary as a PDF*/
    downloadCampaignStepsToPdf(
        campaignId: string,
    ): Observable<Blob | undefined> {
        const url = this.endpointUrl + '/' + campaignId + '/download/pdf';
        const file: FileUpdate = {
            filename: 'campaign_steps',
            extension: 'pdf',
        };
        return this.fileService.downloadFile(file, url);
    }
}
