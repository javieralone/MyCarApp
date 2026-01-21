import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
@Component({
    templateUrl: './home.component.html',
    standalone: true,
    imports: [CommonModule, RouterModule],
    styleUrls: ['./home.component.scss'],
})
export class HomeComponent {}
