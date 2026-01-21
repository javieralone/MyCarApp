import { Pipe, PipeTransform} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({
    name: 'safeUrl',
    standalone: true
})

export class SafeUrlPipe implements PipeTransform{
    constructor(protected sanitizer: DomSanitizer) {}

    /** sanatize html */
    public transform(value: any): any {
      if (!value || !value.length) {
        return '';
      }

      return this.sanitizer.bypassSecurityTrustResourceUrl(value);
    }
  }
