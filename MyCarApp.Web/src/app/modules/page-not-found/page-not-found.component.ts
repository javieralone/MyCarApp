import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
@Component({
    templateUrl: './page-not-found.component.html',
    standalone: true,
    imports: [CommonModule, ButtonModule],
})
export class PageNotfoundComponent {
    defaultTranslation = DEFAULT_TRANSLATION;
    constructor(private router: Router) {}

    /** go to homepage */
    navigateToHomePage(): void {
        this.router.navigateByUrl('/projects');
    }
}
