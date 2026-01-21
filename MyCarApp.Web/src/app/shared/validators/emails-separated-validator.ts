import {
    AbstractControl,
    FormControl,
    ValidatorFn,
    Validators,
} from '@angular/forms';

/**
 * custom Validator for checking multiple separated emails
 */
export function emailsSeparatedValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
        const emails = control.value ?? [];
        const forbidden = emails.some((email: string) =>
            Validators.email(new FormControl(email)),
        );
        return forbidden ? { toAddress: { value: control.value } } : null;
    };
}
