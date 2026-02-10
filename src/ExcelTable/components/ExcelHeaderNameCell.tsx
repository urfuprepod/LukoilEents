import {
    FC,
    RefObject,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import styles from "./style.module.css";
import classNames from "classnames";
import { ITableColumn } from "entities/ExcelTable/types";
import { Settings } from "lucide-react";
import { SettingsContent } from "entities/ExcelTable/components";
import { useColorSettings } from "ExcelTable/helpers/hooks";
import { useEffectSkipFirstRender } from "hooks";
import { useAppSelector } from "app/hooks";
import { useIndexedContext } from "processes/indexedDBContext";
import { useTableContext } from "ExcelTable/context";

type Props = {
    column: ITableColumn;
    expanded: boolean;
    indexes: number[];
    isMaximize: boolean;
    draggable: RefObject<string | null>;
    onChangeDraggable: (id: string | null) => void;
    width?: number;
    customTitle: string;
    columnConfigName: string;
};

const ExcelHeaderNameCell: FC<Props> = ({
    column,
    isMaximize,
    draggable,
    onChangeDraggable,
    expanded,
    width: configWidth,
    indexes,
    columnConfigName,
    customTitle,
}) => {
    const { Name: name } = column;

    const [isOpen, setIsOpen] = useState(false);
    const closeModal = useCallback(() => {
        setIsOpen(false);
    }, [setIsOpen]);
    const { colors: stateColors } = useAppSelector((state) => state.Excel);

    const [colors, changeColor, rewriteColors] = useColorSettings();
    const { updateIndexedTable } = useIndexedContext();
    const { activeTable } = useTableContext();

    useEffectSkipFirstRender(() => {
        if (!isOpen) {
            rewriteColors(stateColors);
        }
    }, isOpen);

    const ref = useRef<HTMLDivElement>(null);

    const onPlusClick = () => {
        if (activeTable) {
            updateIndexedTable(activeTable.tableId, {
                openedRows: indexes,
            });
        }
    };
    const onMinusClick = () => {
        if (activeTable) {
            updateIndexedTable(activeTable.tableId, {
                openedRows: [],
            });
        }
    };

    const uniqName = useMemo(() => String(column.Id), [column]);
    const [trigger, setTrigger] = useState(false);

    const onMouseMove = (e: MouseEvent) => {
        if (draggable.current == uniqName && ref.current) {
            const a = Array.from(document.querySelectorAll(".property"));

            const dispercion =
                ref.current.clientWidth -
                (e.clientX - ref.current.getBoundingClientRect().left);

            if (!!a.length) {
                const moe = dispercion / a.length;
                a.forEach((el) => {
                    const elemnt = el as HTMLDivElement;
                    elemnt.style.minWidth =
                        +elemnt.style.minWidth.replace("px", "") + moe + "px";
                });

                setTrigger((prev) => !prev);
            }

            ref.current.style.minWidth =
                e.clientX - ref.current.getBoundingClientRect().left + "px";
        }
    };

    useEffect(() => {
        document.addEventListener("mousemove", onMouseMove);
        return () => {
            document.removeEventListener("mousemove", onMouseMove);
        };
    }, [uniqName]);

    const [minWidth, setMinWidth] = useState(0);

    useEffect(() => {
        setTimeout(() => {
            if (ref.current) {
                console.log(configWidth, ref.current.getBoundingClientRect().width, (document.body.clientWidth - 60) * 0.21 - 2, "width");
                const width = Math.max(
                    ref.current.getBoundingClientRect().width,
                    (document.body.clientWidth - 60) * 0.21 - 2
                );

                setMinWidth(width);
            }
        }, 400);
    }, [column.Id, configWidth]); // Пустой массив зависимостей = эффект выполнится только после первого рендера

    return (
        <>
            <th
                aria-colindex={0}
                className={classNames(
                    styles["excel-name-cell-container"],
                    "main"
                )}
                data-width={minWidth}
                rowSpan={expanded ? 2 : 1}
            >
                <Settings
                    fontSize={14}
                    width={18}
                    height={18}
                    onClick={() => setIsOpen(true)}
                    className={styles["excel-name-cell__settings"]}
                />

                <SettingsContent
                    colors={colors}
                    changeColor={changeColor}
                    isOpen={isOpen}
                    onClose={closeModal}
                />

                {!isMaximize && (
                    <div
                        className={styles.resizer}
                        onMouseDown={() => onChangeDraggable(uniqName)}
                    />
                )}

                <div
                    ref={ref}
                    style={{
                        minWidth:
                            minWidth ?? `calc((100vw - 60px) * 0.21 - 2px)`,
                    }}
                    className={classNames(styles["excel-header__cell"], {
                        [styles.maximize]: isMaximize,
                        [styles.ready]: minWidth !== 0,
                    })}
                >
                    <span onClick={onPlusClick} className={styles.plus}>
                        +
                    </span>
                    {name}
                    <span onClick={onMinusClick} className={styles.minus}>
                        -
                    </span>
                </div>
            </th>
        </>
    );
};

export default ExcelHeaderNameCell;
