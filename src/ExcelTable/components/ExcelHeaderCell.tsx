import React, {
    FC,
    RefObject,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import styles from "./style.module.css";
import { useTableContext } from "../context";
import classNames from "classnames";
import { ITableColumn } from "entities/ExcelTable/types";
import { withSortingClass } from "hocs/withSortingClass";
import { useAppSelector } from "app/hooks";

type Props = {
    column: ITableColumn;
    ariaColindex?: number;
    draggable: RefObject<string | null>;
    onChangeDraggable: (id: string | null) => void;
    draggableTrigger: boolean;
    expanded: boolean;
    subColumns: ITableColumn[];
    width?: number;
    customTitle: string;
    columnConfigName: string;
    isLoading: boolean | undefined;
};

const ExcelHeaderCell: FC<Props & { sortingClass: string }> = (props) => {
    const {
        column,
        ariaColindex,
        sortingClass,
        draggable,
        subColumns,
        width: configWidth,
        draggableTrigger,
        onChangeDraggable,
        customTitle,
        columnConfigName,
        isLoading,
    } = props;
    const { Name: name, Children: children } = column;
    const uniqName = useMemo(
        () => String(column.ReportColumnType) + customTitle,
        [column, customTitle]
    );

    const {
        currentColumn,
        changeColumnsPositions,
        toggleSorting,
        columnWidthSettings,
        isGudiesPage,
    } = useTableContext();

    const dragStartHandler = (e: React.DragEvent<HTMLTableCellElement>) => {
        const cell = e.target as HTMLTableCellElement;
        if (cell.dataset.column) currentColumn.current = uniqName;
    };
    const { showHiddenValues, fontWidth } = useAppSelector(
        (state) => state.Excel
    );

    const partsName = useMemo(() => {
        return name.split(`\n`);
    }, [name]);

    const configuration = useMemo(() => {
        const isExpanded = !!(!column.Children && subColumns.length);
        const mySubColumns = subColumns.filter(
            (el) => el.ParentId && el.ParentId === column.Id
        );
        const subWidth = mySubColumns.reduce(
            (acc: number, cur: ITableColumn) => {
                acc += (columnWidthSettings[`${cur.Id}`] ?? 0) * fontWidth + 23;
                return acc;
            },
            0
        );

        const widthByText = Math.max(...partsName.map((el) => el.length));

        const mineWidth =
            Math.max(columnWidthSettings[`${column.Id}`] ?? 1, widthByText) *
                fontWidth +
            24; // 24 - padding

        return { expanded: isExpanded, minWidth: subWidth || mineWidth };
    }, [column, subColumns, partsName]);

    const dragEndHandler = (e: React.DragEvent<HTMLTableCellElement>) => {
        const cell = e.currentTarget as HTMLTableCellElement;
        cell.style.opacity = "1";
    };

    const dragOverHandler = (e: React.DragEvent<HTMLTableCellElement>) => {
        e.preventDefault();
        const cell = e.currentTarget as HTMLTableCellElement;
        cell.style.opacity = "0.5";
    };

    const dropHandler = (e: React.DragEvent<HTMLTableCellElement>) => {
        e.preventDefault();
        const cell = e.currentTarget as HTMLTableCellElement;
        cell.style.opacity = "1";
        changeColumnsPositions(cell);
        // currentColumn.current = "";
    };

    const colSpan = useMemo<number>(() => {
        if (!children) return 1;
        if (showHiddenValues) return children.length;
        return children.filter((el) => !el.IsHidden).length;
    }, [children, showHiddenValues]);

    const hasNotSubcolumns = !children?.length;

    const ref = useRef<HTMLDivElement>(null);
    const [trigger, setTrigger] = useState(false);

    const onMouseMove = (e: MouseEvent) => {
        if (draggable.current === String(column.Id) && ref.current) {
            const a = Array.from(document.querySelectorAll(".property"));
            const dispercion =
                ref.current.clientWidth -
                (e.clientX - ref.current.getBoundingClientRect().left);

            const futureWidth =
                +ref.current.style.minWidth.replace("px", "") - dispercion;

            if (!!a?.length) {
                const elemnt = a.at(-1) as HTMLDivElement;

                const w1 = document.querySelector(".home")!.clientWidth; // таблица
                const w2 = document.querySelector(".cont")!.clientWidth; // контейнер
                if (dispercion > 0 && (w2 - 18) >= w1) {

                    if (ref.current === elemnt) {
                        console.log(w2, w1)
                        const moe = dispercion / (a.length - 1);
                        if (futureWidth > configuration.minWidth) {
                            a.slice(0, -1).forEach((el) => {
                                const element = el as HTMLDivElement;
                                element.style.minWidth =
                                    +element.style.minWidth.replace("px", "") +
                                    moe +
                                    "px";
                            });
                        }
                    } else {
                        elemnt.style.minWidth =
                            +elemnt.style.minWidth.replace("px", "") +
                            dispercion +
                            "px";
                    }
                }

                setTrigger((prev) => !prev);
            }
            ref.current.style.minWidth =
                Math.max(configuration.minWidth, futureWidth) + "px";
        }
    };

    useEffect(() => {
        document.addEventListener("mousemove", onMouseMove);
        return () => {
            document.removeEventListener("mousemove", onMouseMove);
        };
    }, [uniqName, configuration.minWidth, column.Id]);

    const [minWidth, setMinWidth] = useState(0);

    useEffect(() => {
        if (ref.current) {
            // Получаем текущую ширину элемента
            const width = ref.current.getBoundingClientRect().width;
            setMinWidth(
                // configWidth ??
                Math[isGudiesPage ? "min" : "max"](
                    Math.min(width, 320),
                    configuration.minWidth
                )
            );
        }
    }, [
        uniqName,
        ref,
        
        configuration.minWidth,
    ]);

    return (
        <>
            <th
                draggable={!draggableTrigger}
                onDragStart={dragStartHandler}
                onDragLeave={dragEndHandler}
                onDragEnd={dragEndHandler}
                onDragOver={dragOverHandler}
                onDrop={dropHandler}
                data-column={uniqName}
                aria-colindex={ariaColindex}
                className={classNames(styles["excel-header__element"], "main")}
                colSpan={colSpan}
                rowSpan={configuration.expanded ? 2 : 1}
            >
                <div
                    ref={isLoading ? null : ref}
                    style={{
                        minWidth: minWidth || `calc((100vw - 60px) * 0.175)`,
                    }}
                    onClick={() => {
                        if (hasNotSubcolumns) {
                            toggleSorting(`Cell-${column.Id}`);
                        }
                    }}
                    className={classNames(
                        styles["excel-header__cell"],
                        "property",
                        styles[sortingClass],
                        {
                            [styles.alone]: hasNotSubcolumns,
                        }
                    )}
                >
                    {partsName.map((part, id) => (
                        <span key={id}>{part}</span>
                    ))}
                </div>

                <div
                    className={styles.resizer}
                    onMouseDown={() => onChangeDraggable(String(column.Id))}
                />
            </th>
        </>
    );
};

export default withSortingClass(ExcelHeaderCell);
