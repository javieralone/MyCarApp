import { $localize } from '@angular/localize/init';
import { Pipe, PipeTransform } from '@angular/core';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Pipe({
    name: 'yesNo',
    standalone: true,
})
export class YesNoPipe implements PipeTransform {
    transform(value: boolean): string {
        return value
            ? $localize`:@@messages.yes: ${DEFAULT_TRANSLATION.messages.yes}`
            : $localize`:@@messages.no: ${DEFAULT_TRANSLATION.messages.no}`;
    }
}
