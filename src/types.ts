export interface SwaggerUrlItem {
    name: string;
    url?: string;
    input?: string;
    swagger?: string;
    options?: Record<string, any>;
}

export interface SwaggerToApiConfig {
    workspaceFolder?: string;
    swaggerUrls?: SwaggerUrlItem[];
    options?: Record<string, any>;
}

export interface SwaggerToApiOption {
    workspaceFolder: string;
    templatesPath: string;
    swaggerUrls: SwaggerUrlItem[];
    baseOptions?: Record<string, any>;
}

export interface WorkspaceFolderResult {
    workspaceFolderFsPath: string;
    workspaceFolderUri?: any;
}
