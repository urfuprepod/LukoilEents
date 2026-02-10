import { AddButton } from "../../components/UI";
import React, { FC, useEffect, useState } from "react";
import styles from "./styles.module.css";
import { Flex, Typography } from "antd";
import { useDebounce } from "app/hooks";
import { SearchInput } from "shared/components";

type Props = {
    title?: string;
    buttonTitle?: string;
    closeShowed: () => void;
    isCreatingMode?: boolean;
    filter?: string;
    updateString?: (val: string) => void;
    needableMargin?: boolean;
};

const TitleWithCreateButton: FC<Props> = React.memo((props) => {
    const {
        title,
        closeShowed,
        buttonTitle,
        isCreatingMode,
        filter,
        updateString,
        needableMargin,
    } = props;

    const [filterValue, setFilterValue] = useState<string>(filter ?? "");
    const debouncedSearchPattern = useDebounce(filterValue);

    useEffect(() => {
        updateString?.(debouncedSearchPattern);
    }, [debouncedSearchPattern]);

    const withSearch = filter !== undefined;

    return (
        <Flex
            align={withSearch ? "stretch" : "center"}
            gap={16}
            vertical={withSearch}
            style={{ marginBottom: needableMargin ? 16 : 0 }}
        >
            <h1>{title}</h1>
            <Flex>
                {withSearch && (
                    <SearchInput
                        className="search"
                        value={filterValue}
                        placeholder="Умный поиск"
                        onChange={(e) => setFilterValue(e.target.value)}
                    />
                )}
                <AddButton
                    icon={isCreatingMode ? "-" : "+"}
                    onClick={closeShowed}
                >
                    {isCreatingMode ? "Отменить" : buttonTitle || "Создать"}
                </AddButton>
            </Flex>

            {isCreatingMode && (
                <Typography.Text strong className={styles["title-creating"]}>
                    (Создание)
                </Typography.Text>
            )}
        </Flex>
    );
});

export default TitleWithCreateButton;
