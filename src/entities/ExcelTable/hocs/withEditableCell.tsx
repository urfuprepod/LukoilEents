import { useMemo, useRef } from "react";
import { EditableCellProps, ITableCell } from "../types";
import { useAppSelector } from "@/app/hooks";

export const withEditableCell = (
    Component: React.ComponentType<EditableCellProps>
) => {
    return (props: EditableCellProps) => {
        const { dataIndex, value, style, canHidden, blocked } = props;

        const openStatus = useRef(false);
        const inputRef = useRef(null);
        const { promises, fontSize, activeIndex } = useAppSelector(
            (state) => state.Excel
        );

        const isEdited = useMemo<boolean>(() => {
            if (!value?.Id) return false;
            const current =
                promises[String(activeIndex?.rate)]?.[String(value.Id)];
            return !!current;
        }, [promises, value]);

        const valueInfo = useMemo(() => {
            return {
                stringValue: value ? String(value.CellData.Value ?? "") : "",
                notAllowedToEdit: blocked || value?.clickable,
            };
        }, [value, blocked]);
    };
};
