import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';

@Component({
    selector: 'rework-tab-menu',
    standalone: true,
    imports: [CommonModule, MenuComponent, RouterModule],
    templateUrl: './tab-menu-editor.component.html',
    styleUrl: './tab-menu-editor.component.scss',
})
export class TabMenuComponent {
    @Input() activeIndex: number = 0;
    @Input() items: MenuItem[] = [];
    @Input() navigationItems: MenuItem[] = [];
    @Input() subTitle: string | undefined;
    @Input() title: string | undefined;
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
