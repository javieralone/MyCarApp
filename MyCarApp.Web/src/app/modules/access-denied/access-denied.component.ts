import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
@Component({
    templateUrl: './access-denied.component.html',
    standalone: true,
    imports: [CommonModule, ButtonModule],
})
export class AccessDeniedComponent {}
