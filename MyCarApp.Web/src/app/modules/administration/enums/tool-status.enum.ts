import { ISelectItem } from '@app/shared/components/table/models/table';
export enum ToolStatus {
    Active = 'Active',
    Inactive = 'Inactive',
}

export const toolStatusOptions: ISelectItem[] = ToolStatus
    ? Object.values(ToolStatus).map((status) => ({
          label: status,
          value: status,
      }))
    : [];
