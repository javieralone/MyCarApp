import { Component } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'rework-blank-layout',
    standalone: true,
    imports: [BrowserModule, RouterModule],
    templateUrl: './blank-layout.component.html',
    styleUrls: ['./blank-layout.component.scss'],
})
export class BlankLayoutComponent {}
