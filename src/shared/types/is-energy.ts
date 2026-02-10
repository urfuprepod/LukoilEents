export type FilterValues = {
    items: { key: string; value: string }[];
    activeValue?: string;
}[];

export interface IRadioFilterItem {
    name: string;
    itemsInLine?: number;
    title?: string;
    startIndex?: number;
    dependsOnName?: string;
    items: FilterValues;
}

export type IndexedTablesInfo = {
    id?: number;
    tableId: number;
    pickedRows: number[];
    openedRows: number[];
};

export type MakeTableActiveParams = {
    needCreatingBefore: boolean;
    reportTemplateId: number;
    tableType: string;
    tableId?: number;
}