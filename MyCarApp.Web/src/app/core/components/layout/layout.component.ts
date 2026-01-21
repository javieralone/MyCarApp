import { Component, OnDestroy, Renderer2, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, finalize, Subscription } from 'rxjs';
import { LayoutService } from '@app/core/services/layout/layout.service';
import { SidebarComponent } from '@app/core/components/side-bar/sidebar.component';
import { NavigationService } from '@app/core/services/navigation/navigation.service';
import { HeaderComponent } from '@app/core/components/header/header.component';
import { RouterModule } from '@angular/router';
import { ProfileMenuComponent } from '@app/core/components/profile-menu/profile-menu.component';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { UserService } from '@app/modules/users/services/user.service';

@Component({
    selector: 'rework-layout',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        SidebarComponent,
        ProfileMenuComponent,
        HeaderComponent,
        TagModule,
    ],

    templateUrl: 'layout.component.html',
})
export class LayoutComponent implements OnDestroy {
    overlayMenuOpenSubscription: Subscription | undefined;

    menuOutsideClickListener: any;

    menuScrollListener: any;

    loading = false;

    @ViewChild(SidebarComponent) appSidebar!: SidebarComponent;

    @ViewChild(HeaderComponent) appTopbar!: HeaderComponent;

    constructor(
        private menuService: NavigationService,
        public layoutService: LayoutService,
        public renderer: Renderer2,
        public router: Router,
        private userService: UserService,
    ) {
        this.loading = true;
        this.userService
            .getCurrentUser()
            .pipe(finalize(() => (this.loading = false)))
            .subscribe();
        this.onOverlayMenu();
        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                this.hideMenu();
            });
    }

    blockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.add('blocked-scroll');
        } else {
            document.body.className += ' blocked-scroll';
        }
    }

    unblockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.remove('blocked-scroll');
        } else {
            document.body.className = document.body.className.replace(
                new RegExp(
                    '(^|\\b)' +
                        'blocked-scroll'.split(' ').join('|') +
                        '(\\b|$)',
                    'gi',
                ),
                ' ',
            );
        }
    }

    hideMenu() {
        this.layoutService.state.overlayMenuActive = false;
        this.layoutService.state.staticMenuMobileActive = false;
        this.layoutService.state.menuHoverActive = false;
        this.menuService.reset();

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }

        if (this.menuScrollListener) {
            this.menuScrollListener();
            this.menuScrollListener = null;
        }

        this.unblockBodyScroll();
    }

    get containerClass() {
        return {
            // eslint-disable-next-line
            'layout-light': this.layoutService.config.colorScheme === 'light',
            // eslint-disable-next-line
            'layout-dim': this.layoutService.config.colorScheme === 'dim',
            // eslint-disable-next-line
            'layout-dark': this.layoutService.config.colorScheme === 'dark',
            // eslint-disable-next-line
            'layout-colorscheme-menu':
                this.layoutService.config.menuTheme === 'colorScheme',
            // eslint-disable-next-line
            'layout-primarycolor-menu':
                this.layoutService.config.menuTheme === 'primaryColor',
            // eslint-disable-next-line
            'layout-transparent-menu':
                this.layoutService.config.menuTheme === 'transparent',
            // eslint-disable-next-line
            'layout-overlay': this.layoutService.config.menuMode === 'overlay',
            // eslint-disable-next-line
            'layout-static': this.layoutService.config.menuMode === 'static',
            // eslint-disable-next-line
            'layout-slim': this.layoutService.config.menuMode === 'slim',
            // eslint-disable-next-line
            'layout-slim-plus':
                this.layoutService.config.menuMode === 'slim-plus',
            // eslint-disable-next-line
            'layout-horizontal':
                this.layoutService.config.menuMode === 'horizontal',
            // eslint-disable-next-line
            'layout-reveal': this.layoutService.config.menuMode === 'reveal',
            // eslint-disable-next-line
            'layout-drawer': this.layoutService.config.menuMode === 'drawer',
            // eslint-disable-next-line
            'layout-static-inactive':
                this.layoutService.state.staticMenuDesktopInactive &&
                this.layoutService.config.menuMode === 'static',
            // eslint-disable-next-line
            'layout-overlay-active': this.layoutService.state.overlayMenuActive,
            // eslint-disable-next-line
            'layout-mobile-active':
                this.layoutService.state.staticMenuMobileActive,
            // eslint-disable-next-line
            'p-input-filled': this.layoutService.config.inputStyle === 'filled',
            // eslint-disable-next-line
            'p-ripple-disabled': !this.layoutService.config.ripple,
            // eslint-disable-next-line
            'layout-sidebar-active': this.layoutService.state.sidebarActive,
            // eslint-disable-next-line
            'layout-sidebar-anchored': this.layoutService.state.anchored,
        };
    }

    ngOnDestroy() {
        if (this.overlayMenuOpenSubscription) {
            this.overlayMenuOpenSubscription.unsubscribe();
        }

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
        }
    }

    onOverlayMenu(): any {
        this.overlayMenuOpenSubscription =
            this.layoutService.overlayOpen$.subscribe(() => {
                if (!this.menuOutsideClickListener) {
                    this.menuOutsideClickListener = this.renderer.listen(
                        'document',
                        'click',
                        (event) => {
                            const isOutsideClicked = !(
                                this.appSidebar.el.nativeElement.isSameNode(
                                    event.target,
                                ) ||
                                this.appSidebar.el.nativeElement.contains(
                                    event.target,
                                ) ||
                                this.appTopbar.menuButton.nativeElement.isSameNode(
                                    event.target,
                                ) ||
                                this.appTopbar.menuButton.nativeElement.contains(
                                    event.target,
                                )
                            );
                            if (isOutsideClicked) {
                                this.hideMenu();
                            }
                        },
                    );
                }

                if (
                    (this.layoutService.isHorizontal() ||
                        this.layoutService.isSlim() ||
                        this.layoutService.isSlimPlus()) &&
                    !this.menuScrollListener
                ) {
                    this.menuScrollListener = this.renderer.listen(
                        this.appSidebar.menuContainer.nativeElement,
                        'scroll',
                        () => {
                            if (this.layoutService.isDesktop()) {
                                this.hideMenu();
                            }
                        },
                    );
                }

                if (this.layoutService.state.staticMenuMobileActive) {
                    this.blockBodyScroll();
                }
            });
    }
}
