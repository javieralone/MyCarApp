export interface EntityChangeEvent {
    entityType: string;
    action: 'create' | 'update' | 'delete';
    entityId?: string;
} 