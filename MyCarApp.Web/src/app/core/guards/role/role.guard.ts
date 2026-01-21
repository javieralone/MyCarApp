import { UserService } from '@modules/users/services/user.service';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, switchMap } from 'rxjs';

@Injectable()
export class RoleGuard {
    constructor(
        private userService: UserService,
        private router: Router,
    ) {}

    public canActivate(): Observable<boolean> {
        // Check if user data is already available
        if (!this.userService.currentUser) {
            // Fetch user data if not already available
            return this.userService.getCurrentUser().pipe(
                switchMap(() => {
                    return this.canActivateRoute();
                }),
            );
        }
        return this.canActivateRoute();
    }

    private canActivateRoute(): Observable<boolean> {
        const isAuthorized = this.userService.isMasterKeyUserOrProjectManagerOrAdmin;
        if (!isAuthorized) {
            this.router.navigateByUrl('/');
            return of(false);
        }
        return of(true);
    }
}
