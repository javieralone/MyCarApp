import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injector } from '@angular/core';
import { AppConfig } from 'app/app.config';
import { BaseOptions } from '@app/core/models/base/base-options.model';
import {
    Observable,
    catchError,
    forkJoin,
    map,
    of,
    switchMap,
    tap,
    throwError,
    Subject,
    shareReplay,
} from 'rxjs';
import {
    BaseResource,
    BaseResponse,
    SearchResponse,
} from '@app/core/models/base/base-resource';
import { NotificationService } from '@app/shared/components/notification/services/notification.service';
import { FilteredCollection } from './filtered-collection';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { EntityChangeEvent } from '@app/core/models/base/entity-change-event.model';

/**
 * Abstract service for interacting with Base rest endpoints.
 * R: resource model:  Settings...
 * C: create model used to create a new resource
 * U: update model used to update a resource
 */
export abstract class BaseService<R extends BaseResource, U = R, C = U> {
    protected readonly http: HttpClient;

    @Inject(ConfirmService) private confirmService!: ConfirmService;
    notificationService: NotificationService;

    // Entity change notification
    private _entityChanged$ = new Subject<EntityChangeEvent>();
    public entityChanged$ = this._entityChanged$.asObservable();

    // Cache for in-flight requests
    private requestCache = new Map<R['id'], Observable<R>>();

    get endpointUrl(): string {
        return this._endpointUrl ?? AppConfig.apiUrl + this.options.path;
    }

    set endpointUrl(url: string | undefined | null) {
        this._endpointUrl = url;
    }

    public _endpointUrl: string | null | undefined;

    protected constructor(
        injector: Injector,
        public readonly options: BaseOptions<R, U, C>,
    ) {
        this.http = injector.get(HttpClient);
        this.notificationService = injector.get(NotificationService);
    }

    /**
     * Retrieves a resource.
     *
     * @param url of the resource
     */
    public get(
        url: string,
        options?: {
            params?:
                | HttpParams
                | {
                      [param: string]: string | string[];
                  };
        },
    ): Observable<R> {
        return this.http.get<R>(url, options);
    }

    /**
     * PUT a resource.
     *
     * @param url of the resource
     */
    public put(url: string, body: any): Observable<R> {
        return this.http.put<R>(url, body);
    }

    /**
     * Retrieves a resource by its id.
     *
     * @param id of the resource.
     */
    public getById(
        id: R['id'],
        queryParams?: { [key: string]: string },
    ): Observable<R> {
        // Create a cache key that includes both id and query params
        const cacheKey = this.createCacheKey(id, queryParams);

        // Check if there's already a request in flight for this id
        if (this.requestCache.has(cacheKey)) {
            return this.requestCache.get(cacheKey)!;
        }

        const options: { [param: string]: { [key: string]: string } } = {};
        if (queryParams) {
            options['param'] = queryParams;
        }

        // Create the request observable with caching
        const request$ = this.get(this.endpointUrl + '/' + id, options).pipe(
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
            // Share the result and cache it until completion
            shareReplay(1),
            // Remove from cache when the request completes (success or error)
            tap({
                next: () => this.requestCache.delete(cacheKey),
                error: () => this.requestCache.delete(cacheKey),
            }),
        ) as Observable<R>;

        // Cache the request
        this.requestCache.set(cacheKey, request$);

        return request$;
    }

    /**
     * Creates a cache key for the request based on id and query parameters
     */
    private createCacheKey(
        id: R['id'],
        queryParams?: { [key: string]: string },
    ): R['id'] {
        if (!queryParams) {
            return id;
        }

        // Sort query params to ensure consistent cache keys
        const sortedParams = Object.keys(queryParams)
            .sort()
            .map((key) => `${key}=${queryParams[key]}`)
            .join('&');

        return `${id}?${sortedParams}`;
    }

    /**
     * returns an observable a the filtered resources list
     */
    public getFilteredList(
        filter: string,
        options?: {
            params?:
                | HttpParams
                | {
                      [param: string]: string | string[];
                  };
        },
    ): Observable<R[]> {
        const url = this.endpointUrl + '?filter=' + filter;
        const observable: Observable<R[]> = this.http.get<R[]>(url, options);
        return observable;
    }

    /**
     * Deletes a single resource
     *
     * @param resource to be deleted
     * @returns observable whether delete was successful
     */
    public delete(endpoint?: string): Observable<boolean> {
        const url = endpoint ? endpoint : this.endpointUrl;
        return this.http.delete(url).pipe(
            // handle success
            tap(() => {
                this.notificationService.showSuccess(
                    $localize`:@@messages.successfullyDeleted:${DEFAULT_TRANSLATION.messages.successfullyDeleted}`,
                );
            }),
            map(() => true),
            // handle error
            catchError(() => {
                this.notificationService.showError(
                    $localize`:@@messages.errorOnDelete:${DEFAULT_TRANSLATION.messages.errorOnDelete}`,
                );
                return of(false);
            }),
        );
    }

    /**
     * Deletes a single resource by id
     *
     * @param id of the resource to be deleted
     * @returns observable whether delete was successful
     */
    public deleteById(id: string): Observable<boolean> {
        const url = this.endpointUrl + '/' + id;
        return this.delete(url);
    }

    /**
     * Deletes a batch of resources
     *
     * @param resources to be deleted (resources or hal resources links)
     * @returns observable whether deletes were successful
     */
    public deleteBatch(resources: R[]): Observable<boolean[]> {
        const observable: Observable<boolean[]> = forkJoin(
            resources.map(() => this.delete()),
        );
        return observable;
    }
    /**
     * Deletes a resource with confirm dialog before
     *
     * @param resource to be deleted
     * @returns observable whether delete was successful
     */
    public deleteConfirm(
        resource: R | undefined,
    ): Observable<boolean | boolean[]> {
        if (!resource) {
            return of(false);
        }
        return this.confirmService
            .confirm({
                icon: 'warning',
                acceptColor: 'warn',
                ...(this.options.messages?.deleteConfirm && {
                    message: this.options.messages?.deleteConfirm(
                        Array.isArray(resource) ? resource : [resource],
                    ),
                }),
            })
            .pipe(
                switchMap((confirm) => {
                    if (confirm) {
                        if (Array.isArray(resource)) {
                            return this.deleteBatch(resource);
                        } else {
                            return this.delete();
                        }
                    } else {
                        return of(false);
                    }
                }),
            );
    }

    /**
     * Creates a resource from a creation model.
     *
     * The creation model usually does not include an ID. However, in many cases the resource model R can be used as
     * the create model as well. In this case the ID attribute is ignored.
     *
     * @param createModel used for creation
     */
    public create(
        createModel: C,
        endpointUrl?: string,
    ): Observable<BaseResponse> {
        const observable: Observable<BaseResponse> = this.http
            .post<BaseResponse>(endpointUrl ?? this.endpointUrl, createModel)
            .pipe(
                // handle success
                tap(() => {
                    this.notificationService.showSuccess(
                        $localize`:@@messages.successfullyCreated:${DEFAULT_TRANSLATION.messages.successfullyCreated}`,
                    );
                    if (this.options.entityType) {
                        this._entityChanged$.next({
                            entityType: this.options.entityType,
                            action: 'create',
                        });
                    }
                }),
                // handle error
                catchError((error) => {
                    error.status === 409
                        ? this.notificationService.showError(
                              $localize`:@@messages.resourceAlreadyExistsConflict:${DEFAULT_TRANSLATION.messages.resourceAlreadyExistsConflict}`,
                          )
                        : this.notificationService.showError(
                              $localize`:@@messages.errorOnCreate:${DEFAULT_TRANSLATION.messages.errorOnCreate}`,
                          );
                    return throwError(
                        () =>
                            new Error(
                                `Error Code: ${error.status}\nMessage: ${error.message}`,
                            ),
                    );
                }),
            );

        return observable;
    }

    /**
     * Updates a resource.
     *
     * @param resource the resource to replace or corresponding url
     * @param update model with changes
     */
    public update(
        update: U,
        id: R['id'],
        url?: string,
    ): Observable<BaseResponse> {
        return this.http
            .put<BaseResponse>(url ?? this.endpointUrl + '/' + id, update)
            .pipe(
                // handle success
                tap(() => {
                    this.notificationService.showSuccess(
                        $localize`:@@messages.successfullyUpdated:${DEFAULT_TRANSLATION.messages.successfullyUpdated}`,
                    );
                    if (this.options.entityType) {
                        this._entityChanged$.next({
                            entityType: this.options.entityType,
                            action: 'update',
                            entityId: id.toString(),
                        });
                    }
                }),
                // handle error
                catchError((error) => {
                    error.status === 409
                        ? this.notificationService.showError(
                              $localize`:@@messages.resourceAlreadyExistsConflict:${DEFAULT_TRANSLATION.messages.resourceAlreadyExistsConflict}`,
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
    public order(id: R['id'], order: number): Observable<void> {
        return this.http
            .put<void>(this.endpointUrl + '/' + id + '/order', {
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

    /**
     * updates a resource by id
     *
     * @param id of the resource to update
     * @param update model
     */
    public updateById(
        id: number | string,
        update: U,
    ): Observable<BaseResponse> {
        return this.update(update, id);
    }

    public getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<R>> {
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<R>> = this.http.post<
            SearchResponse<R>
        >(this.endpointUrl + '/search', requestOptions);
        return observable;
    }

    public tableRequestOptions(filterOptions: FilteredCollection) {
        const { pageNumber, recordsPerPage, filter, sortMeta } = filterOptions;

        return {
            pagination: {
                pageNumber,
                recordsPerPage,
            },
            orderBy: sortMeta,
            filter: {
                ...filter,
            },
        };
    }
}
