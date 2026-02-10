import { FC, useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.css";
import { useTableBodyContext, useTableContext } from "../context";
import classNames from "classnames";
import { useActions, useAppSelector } from "app/hooks";
import { EditableCellProps } from "entities/ExcelTable/types";
import { useEffectSkipFirstRender } from "hooks";
import { EditableElement } from "entities/ExcelTable/components";
import { callError } from "shared/helpers";

interface EditableRef {
    setEditCell: () => void;
    close: () => void;
    openStatus: boolean;
}

const ExcelColumnItem: FC<EditableCellProps> = (props) => {
    const editableRef = useRef<EditableRef>(null);
    const { promises, activeIndex } = useAppSelector((state) => state.Excel);

    async function onEnterClick() {
        const adaptedValue =
            value?.CellData?.CellType === "NUMERIC"
                ? inputValue
                      .replaceAll(".", ",")
                      .replaceAll(/[А-яA-z\/\+\=\\]/g, "")
                      .replaceAll(/\D+$/g, "")
                : inputValue;
        if (value?.Id) {
            if (valueInfo.stringValue !== adaptedValue) {
                addEditing([[String(value.Id), adaptedValue]]);
                backup.current = adaptedValue;
                setInputValue(adaptedValue);
            } else {
                removeFromEditing(String(value.Id));
            }
        } else {
            callError("Id ячейки неверно заполнен или отсутствует");
        }
        increaseEditableCell();
    }

    const {
        dataIndex,
        value,
        style,
        canHidden,
        blocked,
        rowId,
        blockModified,
    } = props;

    const valueInfo = useMemo(() => {
        
        return {
            stringValue: value ? String(value.CellData.Value ?? "") : "",
            notAllowedToEdit: blocked || value?.clickable,
        };
    }, [value, blocked]);

    const [inputValue, setInputValue] = useState<string>(valueInfo.stringValue);
    const backup = useRef<string>(valueInfo.stringValue);

    const [_, setTrigger] = useState(false);

    const {
        updateEditable,
        actualEditable,
        increaseEditableCell,
        pickedCells,
        setPickedCell,
        setDataToEditableCell,
    } = useTableBodyContext();

    const { hiddenCells } = useTableContext();

    const { addEditing, removeFromEditing } = useActions();

    useEffect(() => {
        if (actualEditable === dataIndex && !blockModified) {
            editableRef.current?.setEditCell();
        } else {
            editableRef.current?.close();
            setInputValue(backup.current);
        }
        setTrigger((prev) => !prev);
    }, [actualEditable]);

    useEffect(() => {
        const cur =
            promises[String(activeIndex?.rate)]?.[value?.Id ?? "ungern"] ??
            valueInfo.stringValue;
        backup.current = cur;
        setInputValue(cur);
    }, [dataIndex, valueInfo.stringValue, promises]);

    const isEdited = useMemo<boolean>(() => {
        if (!value?.Id) return false;
        const current = promises[String(activeIndex?.rate)]?.[String(value.Id)];
        return current !== undefined;
    }, [promises, value]);

    useEffectSkipFirstRender(() => {
        if (!isEdited) {
            backup.current = valueInfo.stringValue;
            setInputValue(valueInfo.stringValue);
        }
    }, isEdited);

    const isNone = useMemo<boolean>(() => {
        return !!canHidden && hiddenCells.some((el) => dataIndex.includes(el));
    }, [canHidden, hiddenCells]);

    const isActive = useMemo<boolean>(
        () => pickedCells.pickedCells.some((el) => el.id === dataIndex),
        [pickedCells.pickedCells]
    );

    useEffect(() => {
        if (isActive) {
            setDataToEditableCell(inputValue);
        }
    }, [isActive]);

    useEffectSkipFirstRender(() => {
        if (isActive && pickedCells.operation) {
            setInputValue(pickedCells.operation);
        }
    }, pickedCells.operation);

    return (
        <EditableElement
            style={style}
            value={inputValue}
            data-column={value?.Id ?? -1}
            data-none={blockModified}
            ref={editableRef}
            onEdit={setInputValue}
            isNotAllowedToEdit={blockModified}
            className={classNames(styles["excel-column-item"], {
                [styles.active]: editableRef.current?.openStatus,
                [styles.edited]: isEdited && !editableRef.current?.openStatus,
                [styles.none]: isNone,
                [styles.pickedRecently]: isActive,
            })}
            onEnterClick={onEnterClick}
            onClick={() => {
                if (!isActive) {
                    setPickedCell([{ id: dataIndex, parentRow: rowId }]);
                } else {
                    updateEditable(dataIndex);
                }
            }}
        />
    );
};

export default ExcelColumnItem;
