import { ResourceMode } from "entities/ISGuide/types";
import { FunctionComponent } from "react";
import { AXIS_PARAMS } from "../constants";

export type NumberItemField = {
    [key: string]: number;
};

export interface ITableColumn {
    Id: number;
    IsHidden?: boolean;
    Name: string;
    Children?: ITableColumn[];
    ParentId?: number;
    ReportColumnType?: string;
}

export interface ITableRow {
    Id: number;
    Cells: ITableCell[];
    Children?: ITableRow[];
    IsSummaryRow?: boolean;
    PositionId?: number;
    Index?: number;
}

export interface ITableCell {
    ColumnIds: number[];
    clickable?: boolean;
    onClick?: ActionTypes;
    IsModifyingAvailable?: boolean;
    IsMody?: boolean;
    Id?: number;
    CellData: {
        Value?: number | string;
        CellType?: "TEXT" | "NUMERIC";
    };
}

export interface ITableItem {
    Rows: ITableRow[];
    Id: number;
    EffectiveDate: string;
    Columns: ITableColumn[];
}

export type ResponseTable = ITableItem & { Size: number };

export type RealTable = ITableItem & { title: string };

export type ColorPallete = {
    header: string;
    name: string;
    column: string;
    bottom: string;
};

export type CellData = string | number | boolean | NumberItemField;

export enum StateActions {
    ADD_EDITING = "ADD_EDITING",
    CLEAR = "CLEAR",
}

export enum FilterActions {
    SET_VALUE = "SET_VALUE",
}

export enum VariantActions {
    SET_VARIANT = "SET_VARIANT",
}

export enum PeriodActions {
    FORM_PERIOD = "FORM_PERIOD",
}

export enum SavedReportsActions {
    ADD_REPORT = "ADD_REPORT",
    REMOVE_REPORT = "REMOVE_REPORT",
}

export type TableVariants = "Compressed" | "Heating" | "Electric" | "Fuel";

export interface ITemplateTableDto {
    Id: number;
    IsActive: boolean;
    ReportTableId: number;
    ReportTemplateTableType: string;
}

export type TabsItem = {
    ShortName: string;
    Id: number;
    Name: string;
    ReportTableId?: number | null;
    ReportTemplateTableDtos?: ITemplateTableDto[];
    StartDate?: string;
    EndDate?: string;
    EnergySourceId?: number;
    Mode?: string;
};

export type TableTabItem = TabsItem & {
    filtersState: { [key: string]: string | number | null };
};

export interface PeriodFilter {
    period: string;
    year: number;
    month: number;
    date: string | null;
}
export type PeriodVariants = "Quartal" | "Month" | "Year";

export type PeriodConfiguration = {
    mode: PeriodVariants;
    filter: PeriodFilter;
};

export type SortedMode = "top" | "bottom" | "default";

export type SortedState = {
    mode: SortedMode;
    field: string | null;
};

export type ActionTypes = "history";

export interface ICellActionType {
    url: string;
    Component: FunctionComponent<{
        values: { key: string; value: string }[];
        isLoading: boolean;
    }>;
    title: string;
    needDate?: boolean;
}

export interface ITableLink {
    link: string;
    name: string;
    Icon: JSX.Element;
    children: Pick<ITableLink, "link" | "name" | "onClick">[];
    onClick?: (name: string) => void;
}

export interface TablePageProps {
    cancelModal: () => void;
    currentTableItem: TableTabItem | undefined;
    updateNewItem: (val: { [key: string]: any }) => void;
    createNewTab: (item: TableTabItem) => void;
    errorId: number | null;
    cleanErrorId: () => void;
    trigger: boolean;
    isBottomTableShowed: boolean;
    isActiveMutation: boolean;
    updateTabs: React.Dispatch<React.SetStateAction<TableTabItem[]>>;
}

export type TabsParams = "guide" | "balance";

export interface IGuideRate {
    Id: number;
    key: number;
    StartDate: string;
    EndDate: string;
    Mode: ResourceMode;
    ReportTableId: number;
    EnergySourceId: number;
}

export interface ICellRequest {
    RateTemplateId?: number;
    ReportTemplateId?: number;
    CellId: number;
    Value: string;
}

export type EditableCellProps = {
    dataIndex: string;
    style?: React.CSSProperties;
    canHidden?: boolean;
    blocked?: boolean;
    value?: ITableCell;
    rowId: number;
    blockModified: boolean;
};

export type TabsListProps = {
    items: TableTabItem[];
    onCreateItem: () => void;
    createTabTitle: string;
    type: TabsParams;
};

export type ArchiveProps = {
    type: TabsParams;
    createTab: (item: TableTabItem) => void;
    items: TableTabItem[];
};

export type ColumnPosition = Record<string, any> & { widths: number[], title: string };

export type AxisParamsKeys = keyof typeof AXIS_PARAMS;
