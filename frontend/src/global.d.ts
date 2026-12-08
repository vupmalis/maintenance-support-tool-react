export { };

export interface SearchParameter {
    name: string;
    title: string;
    type: string;
    parameterId: number;
    defaultValue: string;
}

export interface SearchOption {
    name: string;
    dataSource?: string;
    businessEntityType: string;
    searchParameters: SearchParameter[];
}

export interface BusinessEntityDto {
    id: string;
    name: string;
    type: string;
    startDate?: string | null;
    endDate?: string | null;
    attributes: Record<string, unknown>;
    details?: Record<string, Record<string, unknown>>;
    children: Record<string, BusinessEntityDto[]>;
}

export interface DataSourceInfo {
    name: string;
    type: string;
    isProd: boolean;
    connected: boolean;
}

export interface EntityAction {
    name: string;
    toolTip: string;
    type: string;
    script: string;
    reference: string;
    referenceType: string;
}

declare global {
    interface Window {
        javaBridge: {
            sayHello(message: string): void;
            getSearchOptions(): string;
            search(searchOptionName: string, parametersJson: string): string;
            getEntityHierarchy(entityType: string, id: string): string;
            getDataSources(): string;
            connectDataSource(name: string): string;
            disconnectDataSource(name: string): string;
            getActionsForEntityType(entityType: string): string;
            executeAction(entityType: string, entityId: string, actionName: string): string;
        };
    }
}
