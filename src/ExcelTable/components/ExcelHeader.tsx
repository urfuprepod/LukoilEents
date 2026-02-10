import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import styles from "./style.module.css";
import ExcelHeaderCell from "./ExcelHeaderCell";
import ExcelHeaderNameCell from "./ExcelHeaderNameCell";
import { ColumnPosition, ITableColumn } from "entities/ExcelTable/types";
import ExcelHeaderSubCell from "./ExcelHeaderSubCell";
import { useAppSelector } from "app/hooks";
import { useLocalStorage } from "ExcelTable/helpers/hooks";
import { useTableContext } from "ExcelTable/context";
import { getColumnsWidth } from "ExcelTable/helpers/methods";

type Props = {
    columns: ITableColumn[];
    indexes: number[];
    isMaximize: boolean;
    isLoading: boolean | undefined;
};

const ExcelHeader = forwardRef<HTMLTableSectionElement, Props>((props, ref) => {
    const { columns, isMaximize, isLoading, ...rest } = props;

    const {
        showHiddenValues,
        fontSize,
        colors: { header: headerColor },
        activeIndex,
    } = useAppSelector((state) => state.Excel);

    const subColumns = useMemo<ITableColumn[]>(() => {
        return columns.reduce<ITableColumn[]>(
            (acc: ITableColumn[], cur: ITableColumn) => {
                if (!cur.Children?.length) return acc;
                const filteredChildren = cur.Children.filter(
                    ({ IsHidden }) => !IsHidden || showHiddenValues
                );
                return [...acc, ...filteredChildren];
            },
            []
        );
    }, [columns, showHiddenValues]);

    const sliced = columns.slice(1);
    const draggable = useRef<string | null>(null);
    const [draggableTrigger, setDraggableTrigger] = useState<boolean>(false);

    function onChangeDraggable(id: string | null) {
        draggable.current = id;
        setDraggableTrigger(true);
        document.body.classList.add("dragged");
    }

    const { customTitle } = useTableContext();

    const [columnsConfig, setColumnsConfig] = useLocalStorage<ColumnPosition>(
        customTitle,
        { widths: [], title: customTitle }
    );

    function removeDraggable() {
        setDraggableTrigger(false);
        draggable.current = null;
        document.body.classList.remove("dragged");
        const widths = getColumnsWidth();

        setColumnsConfig({ ...columnsConfig, widths });
    }

    useEffect(() => {
        document.addEventListener("mouseup", removeDraggable);

        return () => {
            document.removeEventListener("mouseup", removeDraggable);
        };
    }, []);

    return (
        <thead
            ref={ref}
            data-current={draggable.current}
            data-title={customTitle}
            className={styles["excel-head"]}
            style={{ fontSize: fontSize + "px" }}
        >
            <tr
                className={styles["excel-header"]}
                data-status="parent"
                style={{ backgroundColor: headerColor }}
            >
                <ExcelHeaderNameCell
                    column={columns[0]}
                    width={columnsConfig?.widths?.[0]}
                    isMaximize={isMaximize}
                    draggable={draggable}
                    customTitle={customTitle}
                    columnConfigName={columnsConfig.title}
                    onChangeDraggable={onChangeDraggable}
                    expanded={!!subColumns.length}
                    {...rest}
                />
                {sliced.map((el, index) => (
                    <ExcelHeaderCell
                        key={customTitle + index}
                        isLoading={isLoading}
                        subColumns={subColumns}
                        customTitle={customTitle}
                        columnConfigName={columnsConfig.title}
                        width={columnsConfig?.widths?.[index + 1]}
                        expanded={!!(!el.Children && subColumns.length)}
                        ariaColindex={index + 1}
                        draggable={draggable}
                        onChangeDraggable={onChangeDraggable}
                        column={el}
                        draggableTrigger={draggableTrigger}
                    />
                ))}
            </tr>
            {!!subColumns.length && (
                <tr
                    className={styles["excel-header"]}
                    data-status="parent"
                    style={{ backgroundColor: headerColor }}
                >
                    {subColumns.map((el) => (
                        <ExcelHeaderSubCell
                            key={el.Id}
                            isHidden={false}
                            column={el}
                        />
                    ))}
                </tr>
            )}
        </thead>
    );
});

export default ExcelHeader;
