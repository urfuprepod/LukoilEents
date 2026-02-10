import { ColumnPosition, ITableColumn } from "entities/ExcelTable/types";
import { useLocalStorage } from "./useLocalStorage";
import { useEffect, useMemo, useRef } from "react";
import { getColumnsWidth } from "../methods";

function parseTableColumns(
    columns: ITableColumn[],
    title: string
): ColumnPosition {
    const widths = getColumnsWidth();

    const sortedColumns = columns.reduce((acc, cur, id) => {
        return { ...acc, [String(cur.ReportColumnType)]: id };
    }, {});

    console.log(sortedColumns);
    return { ...sortedColumns, widths, title };
}

export const useColumnPositions = (
    customTitle: string,
    defaultColumns: ITableColumn[]
) => {
    const [columns, setColumns] = useLocalStorage<ColumnPosition>(
        customTitle,
        parseTableColumns(defaultColumns, customTitle)
    );

    useEffect(() => {
        if (!columns.widths?.length) {
            setColumns(parseTableColumns(defaultColumns, customTitle));
        }
    }, [customTitle]);

    const sortedColumns = useMemo<ITableColumn[]>(() => {
        return [...defaultColumns].sort((a, b) => {
            return (
                columns[String(a.ReportColumnType)] -
                columns[String(b.ReportColumnType)]
            );
        });
    }, [defaultColumns, columns]);

    function changeColumnsPositions(target: HTMLTableCellElement) {
        const columnName = target.dataset.column;
        if (!columnName || columnName === currentColumn.current) return;
        setColumns((prev) => {
            const newColumns = { ...prev };
            newColumns[currentColumn.current] = prev[columnName];
            newColumns[columnName] = prev[currentColumn.current];
            return newColumns;
        });
        // currentColumn.current = '';
    }

    useEffect(() => {
        currentColumn.current = "";
    }, [columns]);

    const currentColumn = useRef<keyof ColumnPosition | "">("");

    return { columns, currentColumn, sortedColumns, changeColumnsPositions };
};
