import { Injectable } from '@angular/core';
import { UrlTree } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AppConfig } from 'app/app.config';
import { Observable } from 'rxjs';

  /**
   * Routing guard.
   * Use canActivate function to be called by app-routing.module.ts -> canActivate.
   * Will navigate AppConfig.LOGIN_PATH->'/login' if user token is invalid.
   */
@Injectable()
export class AuthGuard {

  constructor(private authService: AuthService) { }

  public canActivate():
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    if (!this.authService.isTokenValid()) {
      window.open(AppConfig.loginPath,'_self');
      return false;
    }

    return true;
  }

}
