import { Pipe, PipeTransform } from '@angular/core';
import { AppConfig } from '@app/app.config';

@Pipe({
    name: 'localNumberFormat',
    standalone: true
})
export class LocalNumberFormatPipe implements PipeTransform {
    defaultValue = 0;
    transform(
        value: number,
        minimumFractionDigits = 2,
        maximumFractionDigits = 2,
    ): string {
        const locale = AppConfig.localNumberFormat();
        if (!value) value = this.defaultValue;
        return value.toLocaleString(locale, {
            minimumFractionDigits: minimumFractionDigits,
            maximumFractionDigits: maximumFractionDigits,
        });
    }
}
