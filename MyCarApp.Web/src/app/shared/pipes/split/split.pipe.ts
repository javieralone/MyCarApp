import { Pipe, PipeTransform} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({
    name: 'split',
    standalone: true
})

export class SplitPipe implements PipeTransform{
    constructor(protected sanitizer: DomSanitizer) {}

    /** split string */
    public transform(value: string): string {
      if (!value || !value.length) {
        return '';
      }

     return value.split(/(?=[A-Z])/).join(' ');
        }
  }
