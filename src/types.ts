import type { GenerateApiParams } from 'swagger-typescript-api';

export interface SwaggerUrlItem {
    name: string;
    url?: string;
    input?: string;
    swagger?: string;
    options?: Partial<GenerateApiParams>;
}

export interface SwaggerToApiConfig {
    workspaceFolder?: string;
    swaggerUrls?: SwaggerUrlItem[];
    options?: Partial<GenerateApiParams>;
}

export interface SwaggerToApiOption {
    workspaceFolder: string;
    templatesPath: string;
    swaggerUrls: SwaggerUrlItem[];
    baseOptions?: SwaggerToApiConfig['options'];
}
