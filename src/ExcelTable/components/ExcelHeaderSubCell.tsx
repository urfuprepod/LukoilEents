import { FC, useMemo } from "react";
import classNames from "classnames";
import styles from "./style.module.css";
import { useTableContext } from "../context";
import { ITableColumn } from "entities/ExcelTable/types";
import { withSortingClass } from "hocs/withSortingClass";
import { useAppSelector } from "app/hooks";
import { Flex } from "antd";

type Props = {
    column: Required<ITableColumn>["Children"][0];
    isHidden: boolean;
};

const ExcelHeaderSubCell: FC<Props & { sortingClass: string }> = (props) => {
    const { column, isHidden, sortingClass } = props;
    const name = `Cell-${column.Id}`;

    const { toggleSorting, columnWidthSettings } = useTableContext();

    const { fontSize, fontWidth } = useAppSelector((state) => state.Excel);

    const partsName = useMemo<string[]>(() => {
        return column.Name.split(`\n`);
    }, [column.Name]);

    const minWidth = useMemo<number>(() => {
        return ((columnWidthSettings[`${column.Id}`] ?? 0)) * fontWidth + 21; // 25 - padding
    }, [fontWidth, column.Id, columnWidthSettings]);

    return (
        <th
            style={{
                fontSize: fontSize + "px",
                minWidth,
            }}
            className={classNames(
                styles["excel-sub-row__item"],
                styles[sortingClass],
                {
                    [styles.none]:
                        isHidden && "hidden" in column && column.hidden,
                }
            )}
            onClick={() => toggleSorting(name)}
        >
            <Flex vertical align="center" gap={5}>
                {partsName.map((part, id) => (
                    <span key={id}>{part}</span>
                ))}
            </Flex>
        </th>
    );
};

export default withSortingClass<Props>(ExcelHeaderSubCell);
