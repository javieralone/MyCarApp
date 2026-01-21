import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Breadcrumb } from '@app/shared/components/breadcrumb/models/breadcrumb.model';
import { BreadcrumbService } from '@app/shared/components/breadcrumb/services/breadcrumb.service';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Component({
    selector: 'rework-breadcrumb',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent implements OnInit, OnDestroy {
    destroy$: Subject<boolean> = new Subject<boolean>();
    breadcrumbs: Breadcrumb[] | undefined;

    get title(): string {
        return $localize`:@@navigation.home:${DEFAULT_TRANSLATION.navigation.home}`;
    }

    constructor(private breadcrumbService: BreadcrumbService) {}

    ngOnInit(): void {
        this.breadcrumbService.breadcrumbs$
            .pipe(takeUntil(this.destroy$))
            .subscribe((crumbs: Breadcrumb[]) => {
                this.breadcrumbs = crumbs;
            });
    }

    /**
     * Check if a breadcrumb is currently resolving its name
     */
    isResolving(breadcrumb: Breadcrumb): boolean {
        return breadcrumb.isResolving || false;
    }

    /**
     * Get the display name for a breadcrumb, handling loading states
     */
    getDisplayName(breadcrumb: Breadcrumb): string {
        if (this.isResolving(breadcrumb)) {
            return '';
        }
        return breadcrumb.displayName;
    }

    /**
     * unsubscribe observables on destroy
     */
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
