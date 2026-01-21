import { Validators, ValidatorFn, AsyncValidatorFn } from '@angular/forms';

export const VALIDATORS_CONFIG: ValidatorsConfig = {
  name: [
    Validators.minLength(1),
    Validators.maxLength(128),
  ],
  description: [
    Validators.minLength(3),
  ],
  email: [
    Validators.email,
    Validators.minLength(3),
    Validators.maxLength(128),
  ]
};

/**
 * interface for the validators config
 */
export interface ValidatorsConfig {
  name: (ValidatorFn | AsyncValidatorFn)[];
  description: (ValidatorFn | AsyncValidatorFn)[];
  email: (ValidatorFn | AsyncValidatorFn)[];
}
