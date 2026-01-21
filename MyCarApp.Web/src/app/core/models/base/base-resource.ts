export interface BaseResource {
    id: string | number;
    name?: string;
}

export interface SearchResponse<T> {
    totalRecords: number,
    results: T[]
}

export interface BaseResponse{
    id: string | number;
}
