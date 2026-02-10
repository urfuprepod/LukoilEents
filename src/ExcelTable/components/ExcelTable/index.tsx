import { FC, useRef, useState, useEffect, useMemo } from "react";
import { TableBodyContext, TableContext } from "ExcelTable/context";
import {
    usePickedCells,
    useColumnPositions,
    useEditableCell,
    useUpdateEditablePromises,
    useFontWidth,
} from "ExcelTable/helpers/hooks";
import ExcelHeader from "../ExcelHeader";
import ExcelRow from "../ExcelRow";
import styles from "./styles.module.css";
import { useEffectSkipFirstRender } from "hooks";
import { useSortedRows } from "ExcelTable/helpers/hooks/useSortedRows";
import { useMap } from "hooks/useMap";
import { RealTable, TableTabItem } from "entities/ExcelTable/types";
import { useActions, useAppSelector } from "app/hooks";
import { DisabledSpace } from "components/UI";
import classNames from "classnames";
import {
    callError,
    findHiddenColumn,
    getAllRowsIdsAndSummary,
} from "shared/helpers";
import { IndexedTablesInfo } from "shared/types/is-energy";
import { useIndexedContext } from "processes/indexedDBContext";
import { useColumnMinWidth } from "ExcelTable/helpers/hooks/useColumnMinWidth";
import { useLocation } from "react-router-dom";
import ExcelTableSpace from "../ExcelTableSpace";

type TableProps = {
    currentTable: RealTable;
    isLoading?: boolean;
    isBottomTableShowed?: boolean;
    updateTabs: React.Dispatch<React.SetStateAction<TableTabItem[]>>;
};

const ExcelTable: FC<TableProps> = (props) => {
    const { currentTable, isLoading, isBottomTableShowed, updateTabs } = props;
    const { Id, Rows: data, Columns: columns } = currentTable;

    const ref = useRef<HTMLTableElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLTableSectionElement>(null);
    useFontWidth();

    const { actualEditable, updateEditable, increaseEditableCell } =
        useEditableCell(ref);

    const { indexedTables, updatePointedRow, updateIndexedTable } =
        useIndexedContext();

    const { pathname } = useLocation();

    useUpdateEditablePromises(updateTabs);

    const {
        pickedCells,
        setPickedCell,
        pickedCellsRef,
        increasePickedCell,
        setDataToEditableCell,
        setOperation,
    } = usePickedCells(
        ref,
        containerRef,
        bodyRef,
        () => {
            if (actualEditable !== pickedCells.pickedCells?.[0]?.id) {
                updateEditable();
            }
        },
        actualEditable
    );
    const { addEditing, updateShowStatus } = useActions();

    useEffectSkipFirstRender(() => {
        if (pickedCells.operation && pickedCells.pickedCells.length > 0) {
            const { id } = pickedCells.pickedCells[0];
            updateEditable(id);
        }
    }, pickedCells.operation);

    const onClickNotTable = (e: MouseEvent) => {
        if (!e.target) return setPickedCell([]);
        if (!ref.current?.contains(e.target as Element)) {
            setPickedCell([]);
            updateEditable();
        }
    };

    const onKeyUp = (e: KeyboardEvent) => {
        if (e.ctrlKey) {
            if (e.code === "KeyC" && pickedCellsRef.current.length > 0) {
                navigator.clipboard.writeText(
                    pickedCellsRef.current[0].value ?? ""
                );
            }
            return;
        }
        if (e.altKey) {
            if (e.code === "KeyQ" && pickedCellsRef.current.length > 0) {
                updatePointedRow(
                    activeTableId.current ?? 0,
                    pickedCellsRef.current[0].parentRow
                );
            }
            return;
        }
        increasePickedCell(e);
    };

    const preventKeyDownScrolling = (e: KeyboardEvent) => {
        if (!e.ctrlKey && !e.altKey) {
            if (e.key.includes("Arrow")) e.preventDefault();
            if (
                pickedCellsRef.current.length &&
                e.key.length === 1 &&
                !e.altKey &&
                !e.ctrlKey
            ) {
                setOperation(e.key);
            }
        }
    };

    const onExcelPaste = (e: ClipboardEvent) => {
        if (pickedCellsRef.current.length === 0) return;
        e.preventDefault();
        const data = e.clipboardData;
        if (!data) return;
        const pastedData = data
            .getData("text")
            .split("\n")
            .map((el) => el.replace("\r", ""))
            .filter((sub) => sub.length > 0);

        if (pastedData.length === 0) return;
        let array = Array.from(ref.current?.children || []);
        if (!array.length) return;
        array = Array.from(array.at(-1)?.children || []).filter(
            (el) => (el as HTMLTableRowElement).dataset.status !== "none"
        );
        const row = document.querySelector(
            `tr[data-id="${pickedCellsRef.current[0].parentRow}"]`
        ) as HTMLTableRowElement;
        const index = array.indexOf(row);
        const needable = array.slice(index, index + pastedData.length);
        if (needable.length < pastedData.length)
            return callError("Невозможно вставить значение");
        const columnVip = pickedCellsRef.current[0].id.split(":").at(-1);
        const varchik = needable.reduce<[string, string][]>((acc, cur, id) => {
            const element = cur
                .querySelector<HTMLTableCellElement>(
                    `td[data-id$="${columnVip}"]`
                )!
                .querySelector<HTMLDivElement>("[data-column]")!;

            if (element.dataset.none === "true") {
                return acc;
            }
            const key = element.dataset.column;

            acc.push([key ?? "unegern", pastedData[id]]);
            return acc;
        }, []);

        addEditing(varchik);
    };

    // тут хранятся все слушатели событий на document, в других местах удалил
    useEffect(() => {
        document.addEventListener("click", onClickNotTable);
        document.addEventListener("keyup", onKeyUp);
        document.addEventListener("keydown", preventKeyDownScrolling);
        document.addEventListener("paste", onExcelPaste);

        return () => {
            document.removeEventListener("click", onClickNotTable);
            document.removeEventListener("keyup", onKeyUp);
            document.removeEventListener("keydown", preventKeyDownScrolling);
            document.removeEventListener("paste", onExcelPaste);
        };
    }, []);

    const { fontSize, activeIndex, filteredString } = useAppSelector(
        (state) => state.Excel
    );

    const customTitle = useMemo(() => {
        if (!activeIndex) return "";
        const activeDto =
            activeIndex?.dtos.find(
                (el) => el.ReportTableId === activeIndex.table
            )?.ReportTemplateTableType ?? String(activeIndex.table);

        return `${activeIndex.rate}-${activeDto}-columns`;
    }, [activeIndex]);

    const { currentColumn, sortedColumns, changeColumnsPositions } =
        useColumnPositions(customTitle, columns);

    const { rows, toggleSorting, sorted } = useSortedRows(data);

    const [hiddenCells, toggleHiddenCells] = useMap<string>();

    const [heightConfig, setHeightConfig] = useState({
        height: 0,
        isHidden: false,
    });

    const activeTableId = useRef<null | number>(null);

    const activeTable = useMemo<null | IndexedTablesInfo>(() => {
        if (!activeIndex) return null;
        return (
            indexedTables.find((el) => el.tableId === activeIndex.table) ?? null
        );
    }, [activeIndex, indexedTables]);

    useEffect(() => {
        activeTableId.current = activeTable?.tableId ?? null;
    }, [activeTable]);

    useEffect(() => {
        if (containerRef.current) {
            const elem = containerRef.current as HTMLElement;

            setHeightConfig({
                ...heightConfig,
                height:
                    document.body.clientHeight -
                    elem.getBoundingClientRect().top -
                    8,
            });
        }
    }, [containerRef]);

    const allRowsIdsAndSummary = useMemo(() => {
        return getAllRowsIdsAndSummary(rows);
    }, [rows]);

    const hasHiddenValues = useMemo(() => {
        return findHiddenColumn(sortedColumns);
    }, [sortedColumns]);

    useEffect(() => {
        updateShowStatus({
            hidden: hasHiddenValues,
            summary: allRowsIdsAndSummary.hasSummary,
        });
    }, [hasHiddenValues, allRowsIdsAndSummary.hasSummary]);

    useEffectSkipFirstRender(() => {
        if (!activeTable) return;
        if (filteredString.length > 1) {
            updateIndexedTable(activeTable.tableId, {
                openedRows: allRowsIdsAndSummary.indexes,
            });
        } else {
            updateIndexedTable(activeTable.tableId, {
                openedRows: [],
            });
        }
    }, filteredString);

    const columnWidthSettings = useColumnMinWidth(rows);

    const isGudiesPage = useMemo<boolean>(() => {
        return pathname.includes("guides");
    }, [pathname]);

    return (
        <DisabledSpace isActive={!!isLoading} customize zIndex={333}>
            <div
                ref={containerRef}
                style={{
                    maxHeight: heightConfig.height,
                }}
                className={classNames(styles["excel-table-container"], "cont")}
            >
                {activeIndex?.rate}
                <ExcelTableSpace containerRef={containerRef} />
                <table
                    className={classNames(styles["excel-table"], "home")}
                    align="center"
                    cellPadding={0}
                    cellSpacing={0}
                    border={1}
                    ref={ref}
                >
                    <TableContext.Provider
                        value={{
                            changeColumnsPositions,
                            currentColumn,
                            hiddenCells,
                            activeTable,
                            toggleHiddenCells,
                            toggleSorting,
                            sorted,
                            columnWidthSettings,
                            isGudiesPage,
                            customTitle,
                        }}
                    >
                        <ExcelHeader
                            columns={sortedColumns}
                            isMaximize={false}
                            isLoading={isLoading}
                            indexes={allRowsIdsAndSummary.indexes}
                        />
                        <TableBodyContext.Provider
                            value={{
                                actualEditable,
                                pickedCells,
                                setPickedCell,
                                updateEditable,
                                isBottomTableShowed,
                                increaseEditableCell,
                                setDataToEditableCell,
                                increasePickedCell,
                            }}
                        >
                            <tbody
                                style={{ fontSize: fontSize + "px" }}
                                ref={bodyRef}
                                className={classNames({
                                    none: heightConfig.isHidden,
                                })}
                            >
                                {rows.map((row, id) => (
                                    <ExcelRow
                                        key={id}
                                        containerRef={containerRef}
                                        dataIndex={`row-${
                                            row?.PositionId ?? row.Id
                                        }`}
                                        item={row}
                                        columns={sortedColumns}
                                    />
                                ))}
                            </tbody>
                        </TableBodyContext.Provider>
                    </TableContext.Provider>
                </table>
            </div>
        </DisabledSpace>
    );
};

export default ExcelTable;
