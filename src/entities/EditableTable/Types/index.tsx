import { FormInstance, Table } from "antd";
import { IOption } from "./actionCell";

export type EditableTableProps = Parameters<typeof Table>[0];

export type ColumnTypes = Exclude<EditableTableProps["columns"], undefined>;
export type EditableColumnTypes = (ColumnTypes[number] & {
    editable?: boolean;
    dataIndex: string;
    options?: IOption[];
    required?: boolean;
    type?: string;
    inLocalStorageStatus?: "read" | "write";
    multiple?: boolean;
    defaultValue?: any;
    onAddElem?: () => void;
    onAcceptCreatingElem?: (data?: any) => Promise<void>
    onBlur?: (form: FormInstance<any>) => void
})[];

export interface Data {
    Id: number;
    [key: string]: any;
}

export type DataSource = Data & { key: Data["Id"] };
