import { Component, Input } from '@angular/core';

@Component({
    selector: 'rework-card',
    standalone: true,
    imports: [],
    templateUrl: './card.component.html',
    styleUrl: './card.component.scss',
})
export class CardComponent {
    @Input() message = '';
    @Input() title = '';
}
