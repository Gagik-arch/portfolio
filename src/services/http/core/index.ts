import type {
    ApiResponse,
    ConstructorOptions,
    Options,
    ResultType 
} from './types';

const BASE_URL = import.meta.env.VITE_API_URL || '';

class Api {
    private readonly subPathUrl: string;
    private readonly cleanReq: boolean;

    public constructor(options?:ConstructorOptions ) {
        this.subPathUrl = options?.subPathUrl || '';
        this.cleanReq = options?.cleanReq || false;
    }

    public Get<T>({
        url, headers, parser, ...args
    }: Options): ApiResponse<T> {
        return this.#configureRequest<T>({
            headers,
            parser,
            url,
            ...args,
        });
    }

    public Post<T>({
        url, data, headers, parser, ...args
    }: Options): ApiResponse<T> {
        return this.#configureRequest<T>({
            data,
            headers,
            method: 'post',
            parser,
            url,
            ...args,
        });
    }

    #configureRequest<T>({
        url = '',
        data,
        headers = {},
        method = 'get',
        parser = 'json',
        ...args
    }: Options): ApiResponse<T> {
        const URL = `${this.cleanReq ? '' : BASE_URL}${this.subPathUrl}${url}`;

        const _headers = new Headers({
            ...headers,
        });

        const {
            signal, clear,
        } = this.#abort();

        const options: RequestInit = {
            headers: _headers,
            method,
            signal,
            ...args,
        };

        if (data !== undefined) {
            options.body = data instanceof FormData ? data : JSON.stringify(data);
        }

        return fetch(URL, options)
            .then(async (response: Response) => {
                try {
                    if (!response.ok) {
                        if (response.status === 401) {
                            throw new Error(`${response.status}`, {
                                cause: {
                                    status: response.status,
                                    statusText: response.statusText,
                                },
                            });
                        }

                        throw (new Error(`${response.status}`, {
                            cause: response,
                        }));
                    }
                    const header: ResultType<T>['headers'] = {};

                    for (const [
                        key,
                        value 
                    ] of response.headers.entries()) {
                        header[key] = value;
                    }

                    const resp = await this.#parseResponse(response, parser);

                    const result: ResultType<T> = {
                        data: resp,
                        headers: header,
                    };

                    return result;

                } catch (error: unknown) {
                    if (typeof error === 'string') throw (new Error(error));
                    else if (error instanceof Error) throw (new Error(error.message));
                    else throw new Error('Unknown Error');
                } finally {
                    clear();
                }
            });
    }

    #abort(millisecond:number = 10 * 1000) {
        const controller = new AbortController();

        const timer = setTimeout(() => {
            controller.abort();
        }, millisecond);

        return {
            signal: controller.signal,
            clear: () => {
                clearTimeout(timer);
            },
        };
    }

    async #parseResponse(
        response: Response,
        parser: Options['parser']
    ) {
        switch (parser) {
                case 'text': return response.text();
                case 'blob': return response.blob();
                case 'stream': return response.body;
                default: return response.json();
        }
    }
}

export default Api;
