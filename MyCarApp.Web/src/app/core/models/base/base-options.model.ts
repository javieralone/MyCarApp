
export interface BaseOptions<R, U = R, C = U> {
  /** resource name used for object keys, usually in camelCase, e.g. 'Customer, Work Load' */
  name: string;
  /** resource path in API, usually in kebab-case, e.g. 'Customer, Work Load' */
  path: string;
  /** entity type for cache management, e.g. 'project', 'campaign', 'step' */
  entityType?: string;

  /** labels used for success and error messages if no custom messages are provided */
  labels?: {
    none: string;
    singular: string;
    plural: string;
  };

  /** custom messages used for success and error messages */
  messages?: {
    [MessageType.DeleteSuccess]?: (resource: R) => string;
    [MessageType.DeleteError]?: (resource: R) => string;
    [MessageType.UpdateSuccess]?: (resource: R) => string;
    [MessageType.UpdateError]?: (resource: R) => string;
    [MessageType.CreateSuccess]?: (resource: R) => string;
    [MessageType.CreateError]?: (resource: C) => string;
    [MessageType.DeleteConfirm]?: (resource: R[]) => string;
    [MessageType.UnassignConfirm]?: (resource: R[]) => string;
  };
}

/**
 * available HAL dialog message types
 */
export enum MessageType {
  DeleteSuccess = 'deleteSuccess',
  DeleteError = 'deleteError',
  UpdateSuccess = 'updateSuccess',
  UpdateError = 'updateError',
  CreateSuccess = 'createSuccess',
  CreateError = 'createError',
  DeleteConfirm = 'deleteConfirm',
  UnassignConfirm = 'unassignConfirm',
}
