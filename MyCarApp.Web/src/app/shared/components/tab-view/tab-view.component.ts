import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { TabViewModule } from 'primeng/tabview';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';

@Component({
    selector: 'rework-tab-view',
    standalone: true,
    imports: [CommonModule, TabViewModule, RouterModule],
    templateUrl: './tab-view.component.html',
    styleUrl: './tab-view.component.scss',
})
export class TabViewComponent {
    @Input() items: MenuItem[] = [];
    @Input() activeIndex: number = 0;
    @Input() useRouting: boolean = false;
    @Output() activeIndexChange = new EventEmitter<number>();

    constructor(
        private router: Router,
        private route: ActivatedRoute,
    ) {}

    setActiveIndex(index: number): void {
        this.activeIndex = index;
        this.activeIndexChange.emit(this.activeIndex);
    }

    navigateToRoute(routerLink: string): void {
        if (this.useRouting && routerLink) {
            this.router.navigate(['../', routerLink], {
                relativeTo: this.route,
            });
        }
    }

    isActiveRoute(routerLink: string): boolean {
        if (!this.useRouting || !routerLink) return false;
        const currentUrl = this.router.url;
        return (
            currentUrl.endsWith(routerLink) ||
            currentUrl.endsWith(routerLink + '/')
        );
    }

    trackByTabIndex(index: number): number {
        return index ?? -1;
    }
}
