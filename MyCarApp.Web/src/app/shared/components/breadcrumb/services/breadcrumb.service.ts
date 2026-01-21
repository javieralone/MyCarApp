import { Injectable, OnDestroy } from '@angular/core';
import {
    ActivatedRouteSnapshot,
    NavigationEnd,
    Router,
    UrlSegment,
} from '@angular/router';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

import { Breadcrumb } from '@app/shared/components/breadcrumb/models/breadcrumb.model';
import { EntityNameResolverService } from '@app/shared/services/entity-name-resolver.service';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { ProjectService } from '@app/modules/projects/services/project.service';

@Injectable({
    providedIn: 'root',
})
export class BreadcrumbService implements OnDestroy {
    destroy$: Subject<boolean> = new Subject<boolean>();

    get breadcrumbs(): Breadcrumb[] {
        return this._breadcrumbs.value;
    }
    set breadcrumbs(breadcrumbs: Breadcrumb[]) {
        this._breadcrumbs.next(breadcrumbs);
    }
    get breadcrumbs$(): Observable<Breadcrumb[]> {
        return this._breadcrumbs.asObservable();
    }

    private _breadcrumbs: BehaviorSubject<Breadcrumb[]> = new BehaviorSubject<
        Breadcrumb[]
    >([]);

    constructor(
        private router: Router,
        private entityNameResolver: EntityNameResolverService,
        private stepService: StepService,
        private campaignService: CampaignService,
        private projectService: ProjectService
    ) {
        // initial breadcrumb update
        this.updateBreadcrumbsFromRoute();

        // detect route changes and update breadcrumbs
        this.router.events
            .pipe(
                // trigger only NavigationEnd events
                filter((event) => event instanceof NavigationEnd),
                takeUntil(this.destroy$),
            )
            .subscribe(() => {
                this.updateBreadcrumbsFromRoute();
            });

        // Subscribe to entity change events from services
        this.subscribeToEntityChanges();
    }

    /**
     * Subscribe to entity change events from all services
     */
    private subscribeToEntityChanges(): void {
        // Subscribe to step service entity changes
        this.stepService.entityChanged$
            .pipe(takeUntil(this.destroy$))
            .subscribe(event => {
                this.handleEntityChange(event);
            });

        // Subscribe to campaign service entity changes
        this.campaignService.entityChanged$
            .pipe(takeUntil(this.destroy$))
            .subscribe(event => {
                this.handleEntityChange(event);
            });

        // Subscribe to project service entity changes
        this.projectService.entityChanged$
            .pipe(takeUntil(this.destroy$))
            .subscribe(event => {
                this.handleEntityChange(event);
            });
    }

    /**
     * Handle entity change events
     */
    private handleEntityChange(event: any): void {
        // Clear cache for the changed entity type
        if (event.entityType) {
            this.entityNameResolver.clearCacheForEntityType(event.entityType);
            // Force refresh breadcrumbs
            this.updateBreadcrumbsFromRoute();
        }
    }

    /**
     * change breadcrumb display name identified by url
     *
     * @param route
     * @param name
     */
    public changeBreadcrumb(route: ActivatedRouteSnapshot, name: string): void {
        const rootUrl: string = this.createRootUrl(route);
        const breadcrumb: Breadcrumb | undefined = this.breadcrumbs.find(
            (bc: Breadcrumb) => bc.url === rootUrl,
        );

        if (breadcrumb) {
            breadcrumb.displayName = name;
        }
    }

    /**
     * unsubscribe observables on destroy
     */
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }

    /**
     * updates the breadcrumbs based on activated route snapshot
     */
    private updateBreadcrumbsFromRoute(): void {
        let route: ActivatedRouteSnapshot =
            this.router.routerState.root.snapshot;
        let url = '';

        const newCrumbs: Breadcrumb[] = [];

        while (route.firstChild != null) {
            route = route.firstChild;

            // skip if invalid breadcrumb
            if (
                route.routeConfig === null ||
                !route.routeConfig.path ||
                !route.data['breadcrumb']
            ) {
                continue;
            }

            url += `/${this.createUrl(route)}`;

            // Load entity name resolution related parameters
            const entityType = route.data['entityType'];
            const entityId = route.params['id'];
            
            const breadcrumbText = route.data['breadcrumb'] as string;
            
            const newCrumb: Breadcrumb = this.createBreadcrumb(route, url, breadcrumbText, entityType, entityId);
            newCrumbs.push(newCrumb);
        }

        this.breadcrumbs = newCrumbs;
    }

    private createBreadcrumb(
        route: ActivatedRouteSnapshot,
        url: string,
        displayName: string,
        entityType?: string,
        entityId?: string
    ): Breadcrumb {
        const breadcrumb: Breadcrumb = {
            displayName: displayName,
            terminal: this.isTerminal(route),
            url,
            route: route.routeConfig,
            entityType: entityType,
            entityId: entityId
        };

        // If we need resultion and we have the required parameters
        if ( displayName === ':id' && entityType && entityId) {
            breadcrumb.isResolving = true;
            breadcrumb.resolvedName$ = this.entityNameResolver.resolveEntityName(entityType, entityId);
            
            // Subscribe to update the display name when resolved
            breadcrumb.resolvedName$?.subscribe(resolvedName => {
                breadcrumb.displayName = resolvedName;
                breadcrumb.isResolving = false;
            });
        }

        return breadcrumb;
    }

    /**
     * is terminal breadcrumb?
     *
     * @param route
     */
    private isTerminal(route: ActivatedRouteSnapshot): boolean {
        return (
            route.firstChild === null ||
            route.firstChild.routeConfig === null ||
            !route.firstChild.routeConfig.path
        );
    }

    /**
     * create url from route
     *
     * @param route
     */
    private createUrl(route: ActivatedRouteSnapshot): string {
        return route.url.map((s: UrlSegment): string => s.toString()).join('/');
    }

    /**
     * create root url
     *
     * @param route
     */
    private createRootUrl(route: ActivatedRouteSnapshot): string {
        let url = '';
        let next: ActivatedRouteSnapshot = route.root;

        while (next.firstChild !== null) {
            next = next.firstChild;

            if (next.routeConfig === null || !next.routeConfig.path) {
                continue;
            }

            url += `/${this.createUrl(next)}`;

            if (next === route) {
                break;
            }
        }

        return url;
    }

}
