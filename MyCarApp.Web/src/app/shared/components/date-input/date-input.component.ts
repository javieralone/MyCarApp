import { Component, Input, Optional, Output, Self } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { FormControl, NgControl } from '@angular/forms';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CalendarModule } from 'primeng/calendar';
@Component({
    selector: 'rework-date-picker',
    standalone: true,
    imports: [CommonModule, FormsModule, CalendarModule, ReactiveFormsModule],
    templateUrl: './date-input.component.html',
    styleUrls: ['./date-input.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateInputComponent extends AbstractFormControlComponent<
    FormControl,
    string
> {
    @Input() label!: string;
    @Input() fieldClass = '';
    @Input() showTime = false;
    @Input() showSeconds = false;
    @Input() labelClass = 'text-900';
    @Input() format = 'dd/mm/yy';
    @Input() showDatepickerIcon = false;
    @Input() showLabel = true;
    @Input() placeholder = '';
    @Input() public override disabled = false;
    date: Date[] | undefined;
    @Input() minDate!: Date;
    @Input() maxDate!: Date;
    @Output() valueChange = new EventEmitter<Date>();

    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
    ) {
        super(ngControl, cdr);
    }
}
