import { Button, Flex, Modal, Radio, Space, Typography } from "antd";
import { createElement, FC, FunctionComponent, useState } from "react";
import ExcelPopover from "../ExcelPopover";
import styles from "./styles.module.css";
import { HiddenContainer } from "ExcelTable/shared/components";
import { usePeriodFilter } from "./hooks/usePeriodFIlter";
import {
    QuartalSettings,
    MonthSettings,
    YearSettings,
} from "./PeriodSettings/components";
import { useActions } from "app/hooks";
import { PeriodVariants, PeriodFilter } from "entities/ExcelTable/types";

type Props = {
    title: string;
    typeTitle: string;
};

const periodConfiguration: {
    name: string;
    code: PeriodVariants;
    Value: FunctionComponent<{
        filters: PeriodFilter;
        updateFilter: (
            key: keyof PeriodFilter,
            value: PeriodFilter[keyof PeriodFilter]
        ) => void;
        isActive: boolean;
    }>;
}[] = [
    { name: "Месячный", Value: MonthSettings, code: "Month" },
    { name: "Квартальный", Value: QuartalSettings, code: "Quartal" },
    { name: "Годовой", Value: YearSettings, code: "Year" },
];

const ExcelHeaderTitle: FC<Props> = (props) => {
    const { title, typeTitle } = props;

    const { formPeriod } = useActions();

    const [isOpen, setIsOpen] = useState<boolean>(false);

    const { filter, changeFilter, cleanFilters, settings, updateSettings } =
        usePeriodFilter(isOpen);

    return (
        <Flex
            gap={15}
            justify="space-between"
            align="center"
            className={styles["command-title"]}
        >
            <Flex gap={20} align="center">
                <ExcelPopover />
                <Typography.Title level={1}>
                    {typeTitle} / {title}
                </Typography.Title>
            </Flex>

            <Button onClick={() => setIsOpen(true)}>Изменить отчет</Button>

            <Modal
                width={1100}
                open={isOpen}
                title="Сформировать отчет по периоду"
                onCancel={() => {
                    setIsOpen(false);
                    cleanFilters();
                }}
                onOk={() => {
                    formPeriod({ mode: settings, filter });
                    setIsOpen(false);
                }}
            >
                <Radio.Group
                    onChange={(e) => updateSettings(e.target.value)}
                    value={settings}
                    style={{
                        marginBottom: 8,
                    }}
                >
                    {periodConfiguration.map(({ name, code }) => (
                        <Radio.Button key={code} value={code}>
                            {name}
                        </Radio.Button>
                    ))}
                </Radio.Group>
                {periodConfiguration.map(({ code, Value }) => (
                    <HiddenContainer isHidden={settings !== code} key={code}>
                        {createElement(Value, {
                            filters: filter,
                            updateFilter: changeFilter,
                            isActive: settings === code,
                        })}
                    </HiddenContainer>
                ))}
            </Modal>
        </Flex>
    );
};

export default ExcelHeaderTitle;
