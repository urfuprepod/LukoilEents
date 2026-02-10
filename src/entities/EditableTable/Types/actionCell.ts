import { ButtonType } from "antd/es/button";

export enum ActionItemEnum {
    Delete = "delete",
    Edit = "edit",
}

export type ActionItemKeys = "edit" | "delete" | "save" | "cancel";

export interface IActionItem {
    type: string;
    action: (data: any) => Promise<void>;
    icon?: React.ReactNode;
    buttonType?: ButtonType;
    danger?: boolean;
    success?: boolean;
}

export type DefaultButtonConfig = Record<
    string,
    Required<Pick<IActionItem, "icon" | "buttonType" | "danger" | "success">>
>;

export interface IOption {
    key: string;
    value: string | boolean | number;
}
