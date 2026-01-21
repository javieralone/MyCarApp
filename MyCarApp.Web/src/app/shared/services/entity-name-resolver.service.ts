import { Injectable, Injector } from '@angular/core';
import { Observable, of, catchError, map } from 'rxjs';
import { ProjectService } from '@app/modules/projects/services/project.service';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { BrandService } from '@app/modules/administration/services/brands-and-models/brand.service';
import { ToolsetService } from '@app/modules/administration/services/toolset/toolset.service';

export interface EntityNameMapping {
    entityType: string;
    id: string;
    name: string;
}

interface CachedName {
    name: string;
    timestamp: number;
}

@Injectable({
    providedIn: 'root',
})
export class EntityNameResolverService {
    private nameCache = new Map<string, CachedName>();
    private pendingRequests = new Map<string, Observable<string>>();
    private readonly cacheTimeout = 5 * 60 * 1000; // 5 minutes in milliseconds

    constructor(
        private injector: Injector,
        private projectService: ProjectService,
        private campaignService: CampaignService,
        private stepService: StepService,
        private brandService: BrandService,
        private toolsetService: ToolsetService,
    ) {}

    /**
     * Resolve entity name by type and ID
     * @param entityType The type of entity (project, campaign, step, etc.)
     * @param id The entity ID
     * @returns Observable of the entity name
     */
    resolveEntityName(entityType: string, id: string): Observable<string> {
        const cacheKey = `${entityType}:${id}`;

        // Check cache first
        const cached = this.nameCache.get(cacheKey);
        if (cached && this.isCacheValid(cached.timestamp)) {
            return of(cached.name);
        } else if (cached) {
            // Remove expired cache entry
            this.nameCache.delete(cacheKey);
        }

        // Check if there's already a pending request
        if (this.pendingRequests.has(cacheKey)) {
            return this.pendingRequests.get(cacheKey)!;
        }

        // Create new request
        const request = this.fetchEntityName(entityType, id).pipe(
            map((name) => {
                this.nameCache.set(cacheKey, {
                    name: name,
                    timestamp: Date.now(),
                });
                this.pendingRequests.delete(cacheKey);
                return name;
            }),
            catchError(() => {
                this.pendingRequests.delete(cacheKey);
                // Return the ID as fallback
                return of(id);
            }),
        );

        this.pendingRequests.set(cacheKey, request);
        return request;
    }

    /**
     * Check if cached data is still valid
     */
    private isCacheValid(timestamp: number): boolean {
        return Date.now() - timestamp < this.cacheTimeout;
    }

    /**
     * Fetch entity name from the appropriate service
     */
    private fetchEntityName(
        entityType: string,
        id: string,
    ): Observable<string> {
        switch (entityType.toLowerCase()) {
            case 'project':
                return this.projectService
                    .getProject(id)
                    .pipe(
                        map(
                            (project) =>
                                project.projectTitle ||
                                project.customerName ||
                                id,
                        ),
                    );

            case 'campaign':
                return this.campaignService
                    .getById(id)
                    .pipe(
                        map(
                            (campaign) =>
                                campaign.title || campaign.customerName || id,
                        ),
                    );

            case 'step':
                return this.stepService
                    .getById(id)
                    .pipe(map((step) => step.title || id));

            case 'brand':
                return this.brandService
                    .getById(id)
                    .pipe(map((brand) => brand.name || id));
            case 'toolset':
                return this.toolsetService
                    .getById(+id)
                    .pipe(map((toolset) => toolset.name || id));

            default:
                return of(id); // Return ID as fallback for unknown entity types
        }
    }

    /**
     * Clear the name cache
     */
    clearCache(): void {
        this.nameCache.clear();
        this.pendingRequests.clear();
    }

    /**
     * Clear cache for a specific entity type
     * @param entityType The entity type to clear from cache (e.g., 'project', 'campaign', 'step')
     */
    clearCacheForEntityType(entityType: string): void {
        const keysToDelete: string[] = [];

        // Find all cache keys that match the entity type
        for (const key of this.nameCache.keys()) {
            if (key.startsWith(`${entityType}:`)) {
                keysToDelete.push(key);
            }
        }

        // Delete the matching keys
        keysToDelete.forEach((key) => {
            this.nameCache.delete(key);
            this.pendingRequests.delete(key);
        });
    }
}
