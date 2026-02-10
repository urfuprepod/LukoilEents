import { ITableRow } from "entities/ExcelTable/types";
import { useMemo } from "react";

export const useColumnMinWidth = (rows: ITableRow[]) => {
    const widthConfig = useMemo(() => {
        return rows.reduce((acc: Record<string, number>, cur: ITableRow) => {
            cur.Cells.forEach((cell) => {
                if (cell.CellData.CellType === "TEXT") return;

                const data = cell.CellData.Value ?? "0";

                const [main, fractional] = `${data}`.split(".");

                const withoutFractional = Math.floor(main.length / 3);
                const fractionalValue = fractional
                    ? fractional.slice(0, 2).length + 1 // +1 -это сама точка
                    : 0;

                const commonLength =
                    withoutFractional + main.length + fractionalValue;
                const current = cell.ColumnIds[0];

                if (!acc[current] || acc[current] < commonLength) {
                    acc[current] = commonLength;
                }
            });
            return acc;
        }, {});
    }, [rows]);

    return widthConfig;
};
