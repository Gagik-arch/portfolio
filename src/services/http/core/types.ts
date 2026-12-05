export interface Options extends RequestInit {
    url?: string;
    parser?: 'json' | 'text' | 'blob' | 'stream';
    data?: Record<string, unknown>;
}

export interface ResultType<T> {
    data: T;
    headers: Record<string, unknown>;
}

export type ApiResponse<T> = Promise<ResultType<T>>;

export interface ConstructorOptions {
    subPathUrl?: string;
    cleanReq?: boolean;
}
