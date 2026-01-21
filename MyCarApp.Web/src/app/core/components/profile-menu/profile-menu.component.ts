import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserService } from '@app/modules/users/services/user.service';
import { UserUpdate } from '@app/modules/users/models/user.model';
import { LayoutService } from '@app/core/services/layout/layout.service';
import { SidebarModule } from 'primeng/sidebar';
import { Observable } from 'rxjs';

@Component({
    selector: 'rework-profile-menu',
    standalone: true,
    imports: [CommonModule, SidebarModule],
    templateUrl: './profile-menu.component.html',
})
export class ProfileMenuComponent implements OnInit {
    currentUser$!: Observable<UserUpdate | undefined>;
    constructor(
        public layoutService: LayoutService,
        public authService: AuthService,
        private userService: UserService,
    ) {}

    ngOnInit(): void {
        this.currentUser$ = this.userService.currentUser$;
    }

    logout(): void {
        this.visible = false;
        this.authService.logout();
    }

    get visible(): boolean {
        return this.layoutService.state.profileSidebarVisible;
    }

    set visible(_val: boolean) {
        this.layoutService.state.profileSidebarVisible = _val;
    }
}
