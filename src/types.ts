import type { GenerateApiParams } from 'swagger-typescript-api';

export interface SwaggerUrlItem {
    name: string;
    url?: string;
    input?: string;
    options?: Partial<GenerateApiParams>;
}

export interface SwaggerToApiConfig {
    workspaceFolder?: string;
    swaggerUrls?: SwaggerUrlItem[];
    options?: Partial<GenerateApiParams>;
}

export interface ValidatedSwaggerToApiConfig extends SwaggerToApiConfig {
    swaggerUrls: SwaggerUrlItem[];
}

export interface SwaggerToApiProgress {
    current: number;
    total: number;
    name: string;
}

export interface SwaggerToApiOption {
    workspaceFolder: string;
    templatesPath: string;
    swaggerUrls: SwaggerUrlItem[];
    baseOptions?: SwaggerToApiConfig['options'];
    onProgress?: (progress: SwaggerToApiProgress) => void;
}
