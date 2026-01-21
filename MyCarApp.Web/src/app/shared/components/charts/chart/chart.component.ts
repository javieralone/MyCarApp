import { Component, Input } from '@angular/core';
import { ChartModule } from 'primeng/chart';

@Component({
    selector: 'rework-chart',
    standalone: true,
    imports: [ChartModule],
    templateUrl: './chart.component.html',
    styleUrl: './chart.component.scss',
})
export class ChartComponent {
    @Input() type!:
        | 'bar'
        | 'line'
        | 'scatter'
        | 'bubble'
        | 'pie'
        | 'doughnut'
        | 'polarArea'
        | 'radar'
        | undefined;
    @Input() data!: any;
    @Input() options!: any;
    @Input() height!: string | undefined;
    constructor() {}
}
