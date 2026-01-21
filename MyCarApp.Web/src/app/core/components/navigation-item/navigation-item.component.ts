import {
    Component,
    ElementRef,
    HostBinding,
    Input,
    OnDestroy,
    OnInit,
    ViewChild,
    AfterViewChecked,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import {
    animate,
    state,
    style,
    transition,
    trigger,
    AnimationEvent,
} from '@angular/animations';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { DomHandler } from 'primeng/dom';
import { LayoutService } from '@app/core/services/layout/layout.service';
import { NavigationService } from '@app/core/services/navigation/navigation.service';
import { TooltipModule } from 'primeng/tooltip';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Navigation } from '@app/shared/models/navigation/navigation-item.model';
import { ICON_GROUPS_CONFIG } from '@configs/icons.config';

@Component({
    // eslint-disable-next-line
    selector: '[rework-navigationItem]',
    styleUrls: ['./navigation-item.component.scss'],
    templateUrl: './navigation-item.component.html',
    animations: [
        trigger('children', [
            state(
                'collapsed',
                style({
                    height: '0',
                }),
            ),
            state(
                'expanded',
                style({
                    height: '*',
                }),
            ),
            state(
                'hidden',
                style({
                    display: 'none',
                }),
            ),
            state(
                'visible',
                style({
                    display: 'block',
                }),
            ),
            transition(
                'collapsed <=> expanded',
                animate('400ms cubic-bezier(0.86, 0, 0.07, 1)'),
            ),
        ]),
    ],
    standalone: true,
    imports: [CommonModule, RouterModule, TooltipModule],
})
export class NavigationItemComponent
    implements OnInit, OnDestroy, AfterViewChecked
{
    private _item!: Navigation;
    @Input() set item(i: any) {
        this._item = i;
    }

    get item(): any {
        return this._item;
    }

    get currentNavigation(): string | null {
        return sessionStorage.getItem(this.sessionStorageNavigationKey);
    }

    get isCurrentRoute(): boolean {
        return this.item.routerLink == this.currentNavigation;
    }

    @Input() index!: number;

    @Input() @HostBinding('class.layout-root-menuitem') root!: boolean;

    @Input() parentKey!: string;

    @ViewChild('submenu') submenu!: ElementRef;

    active = false;

    menuSourceSubscription: Subscription;

    key = '';
    protected sessionStorageNavigationKey = 'currentNavigation';
    iconGroupsConfig: typeof ICON_GROUPS_CONFIG = ICON_GROUPS_CONFIG;
    constructor(
        public layoutService: LayoutService,
        public router: Router,
        private menuService: NavigationService,
    ) {
        const perviousNavigationRoute = sessionStorage.getItem(
            this.sessionStorageNavigationKey,
        );
        const isAdministrationRoute =
            perviousNavigationRoute?.includes('administration');
        this.active = isAdministrationRoute ?? this.active;
        this.menuSourceSubscription = this.menuService.menuSource$.subscribe(
            (value) => {
                Promise.resolve(null).then(() => {
                    if (value.routeEvent) {
                        this.active =
                            value.key === this.key ||
                            value.key.startsWith(this.key + '-')
                                ? true
                                : false;
                    } else {
                        if (
                            value.key !== this.key &&
                            !value.key.startsWith(this.key + '-')
                        ) {
                            this.active = false;
                        }
                    }
                });
            },
        );

        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                if (this.isSlimPlus || this.isSlim || this.isHorizontal) {
                    this.active = false;
                } else {
                    if (this.item.routerLink) {
                        this.updateActiveStateFromRoute();
                    }
                }
            });
    }

    ngOnInit() {
        this.key = this.parentKey
            ? this.parentKey + '-' + this.index
            : String(this.index);

        if (
            !(this.isSlimPlus || this.isSlim || this.isHorizontal) &&
            this.item.routerLink
        ) {
            this.updateActiveStateFromRoute();
        }
    }

    ngAfterViewChecked() {
        if (
            this.root &&
            this.active &&
            this.layoutService.isDesktop() &&
            (this.layoutService.isHorizontal() ||
                this.layoutService.isSlim() ||
                this.layoutService.isSlimPlus())
        ) {
            this.calculatePosition(
                this.submenu?.nativeElement,
                this.submenu?.nativeElement.parentElement,
            );
        }
    }

    updateActiveStateFromRoute() {
        const activeRoute = this.router.isActive(this.item.routerLink[0], {
            paths: 'exact',
            queryParams: 'ignored',
            matrixParams: 'ignored',
            fragment: 'ignored',
        });

        if (activeRoute) {
            this.menuService.onMenuStateChange({
                key: this.key,
                routeEvent: true,
            });
        }
    }

    onSubmenuAnimated(event: AnimationEvent) {
        if (
            event.toState === 'visible' &&
            this.layoutService.isDesktop() &&
            (this.layoutService.isHorizontal() ||
                this.layoutService.isSlim() ||
                this.layoutService.isSlimPlus())
        ) {
            const el = <HTMLUListElement>event.element;
            const elParent = <HTMLUListElement>el.parentElement;
            this.calculatePosition(el, elParent);
        }
    }

    calculatePosition(overlay: HTMLElement, target: HTMLElement) {
        if (overlay) {
            const { left, top } = target.getBoundingClientRect();
            const [vWidth, vHeight] = [window.innerWidth, window.innerHeight];
            const [oWidth, oHeight] = [
                overlay.offsetWidth,
                overlay.offsetHeight,
            ];
            const scrollbarWidth = DomHandler.calculateScrollbarWidth();
            // reset
            overlay.style.top = '';
            overlay.style.left = '';

            if (this.layoutService.isHorizontal()) {
                const width = left + oWidth + scrollbarWidth;
                overlay.style.left =
                    vWidth < width
                        ? `${left - (width - vWidth)}px`
                        : `${left}px`;
            } else if (
                this.layoutService.isSlim() ||
                this.layoutService.isSlimPlus()
            ) {
                const height = top + oHeight;
                overlay.style.top =
                    vHeight < height
                        ? `${top - (height - vHeight)}px`
                        : `${top}px`;
            }
        }
    }
    itemClick(event: Event) {
        const perviousNavigationRoute = sessionStorage.getItem(
            this.sessionStorageNavigationKey,
        );
        if (
            (this.item.url || this.item.routerLink) &&
            this.item.routerLink?.[0] !== perviousNavigationRoute
        ) {
            this.removeFilterFromStorage();
            sessionStorage.setItem(
                this.sessionStorageNavigationKey,
                this.item.routerLink,
            );
        }
        this.onItemClick(event);
    }

    itemClickChildRoute(event: Event) {
        this.removeFilterFromStorage();
        this.onItemClick(event);
    }

    onItemClick(event: Event) {
        // avoid processing disabled items
        if (this.item.disabled) {
            event.preventDefault();
            return;
        }

        // navigate with hover
        if (
            (this.root && this.isSlim) ||
            this.isHorizontal ||
            this.isSlimPlus
        ) {
            this.layoutService.state.menuHoverActive =
                !this.layoutService.state.menuHoverActive;
        }

        // execute command
        if (this.item.command) {
            this.item.command({ originalEvent: event, item: this.item });
        }

        // toggle active state
        if (this.item.items) {
            this.active = !this.active;

            if (
                this.root &&
                this.active &&
                (this.isSlim || this.isHorizontal || this.isSlimPlus)
            ) {
                this.layoutService.onOverlaySubmenuOpen();
            }
        } else {
            if (this.layoutService.isMobile()) {
                this.layoutService.state.staticMenuMobileActive = false;
            }

            if (this.isSlim || this.isHorizontal || this.isSlimPlus) {
                this.menuService.reset();
                this.layoutService.state.menuHoverActive = false;
            }
        }

        this.menuService.onMenuStateChange({ key: this.key });
    }

    onMouseEnter() {
        // activate item on hover
        if (
            this.root &&
            (this.isSlim || this.isHorizontal || this.isSlimPlus) &&
            this.layoutService.isDesktop()
        ) {
            if (this.layoutService.state.menuHoverActive) {
                this.active = true;
                this.menuService.onMenuStateChange({ key: this.key });
            }
        }
    }

    get submenuAnimation() {
        if (
            this.layoutService.isDesktop() &&
            (this.layoutService.isHorizontal() ||
                this.layoutService.isSlim() ||
                this.layoutService.isSlimPlus())
        ) {
            return this.active ? 'visible' : 'hidden';
        } else
            return this.root
                ? 'expanded'
                : this.active
                  ? 'expanded'
                  : 'collapsed';
    }

    get isHorizontal() {
        return this.layoutService.isHorizontal();
    }

    get isSlim() {
        return this.layoutService.isSlim();
    }

    get isSlimPlus() {
        return this.layoutService.isSlimPlus();
    }

    @HostBinding('class.active-menuitem')
    get activeClass() {
        return this.active && !this.root;
    }
    /** find icon for a given key */
    getIcon(
        iconKey: string | ((...args: any[]) => string) | undefined,
    ): string {
        const icon = this.iconGroupsConfig.find((i) => i.key === iconKey)?.name;
        return icon ? icon : '';
    }

    removeFilterFromStorage(): void {
        const keys = Object.keys(sessionStorage);
        keys.forEach((key) => {
            if (key) {
                sessionStorage.removeItem(key);
            }
        });
    }

    ngOnDestroy() {
        if (this.menuSourceSubscription) {
            this.menuSourceSubscription.unsubscribe();
        }
    }
}
