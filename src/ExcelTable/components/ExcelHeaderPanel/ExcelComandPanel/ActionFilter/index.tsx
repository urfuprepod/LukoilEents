import { useActions, useAppSelector, useDebounce } from "app/hooks";
import { Flex, Input } from "antd";
import React, { useEffect, useState, useTransition } from "react";
import styles from "./style.module.css";

const ActionFilter = () => {
    const { filteredString } = useAppSelector((state) => state.Excel);
    const { setFilterValue } = useActions();

    const [data, setData] = useState(filteredString);
    const value = useDebounce<string>(data, 600);
    const [_, startTransition] = useTransition();

    function onChange(e: React.ChangeEvent<HTMLInputElement>) {
        // setData(e.target.value)
        startTransition(() => setData(e.target.value));
    }

    useEffect(() => {
        if (value !== filteredString) {
            setFilterValue(value);
        }
    }, [value]);

    return (
        <Flex vertical className={styles["input-container"]}>
            <label
                className={styles["input-label"]}
                htmlFor="action-filter-input"
            >
                Фильтрация по содержимому
            </label>
            <Input
                id="action-filter-input"
                allowClear
                height={20}
                width={150}
                // value={data}
                onChange={onChange}
                style={{width: 210}}
            />
        </Flex>
    );
};

export default ActionFilter;
