import { FC, memo, useMemo } from "react";
import { Button, ConfigProvider, Flex, Typography } from "antd";
import { getReportName } from "ExcelTable/helpers/methods";
import { useActions, useAppSelector } from "app/hooks";

type Props = {
    typeTitle: string;
};

const ExcelPeriodSubtitle: FC<Props> = memo(({ typeTitle }) => {
    const { filterPeriodCurrent, currentVariant, activeIndex } = useAppSelector(
        (state) => state.Excel
    );
    const { formPeriod } = useActions();

    const formatedTitle = useMemo(() => {
        return getReportName(filterPeriodCurrent);
    }, [filterPeriodCurrent]);

    function generateReport(edit = false) {}

    const isAvailableSubtitle = filterPeriodCurrent;

    return (
        <ConfigProvider
            theme={{
                components: {
                    Button: {
                        defaultBg: "#339933",
                        defaultActiveColor: "#339933",
                        defaultActiveBorderColor: "#339933",
                        primaryColor: "white",
                        colorPrimary: "#339933",
                        colorPrimaryHover: "green",
                    },
                },
            }}
        >
            <Flex
                align="center"
                justify="space-between"
                gap={20}
                style={{ minHeight: 32 }}
            >
                {(isAvailableSubtitle && (
                    <>
                        <Typography.Title style={{ margin: 0 }} level={2}>
                            {typeTitle} / {formatedTitle}
                        </Typography.Title>
                        <Flex align="center" gap={12}>
                            {activeIndex !== null && (
                                <Button
                                    type="primary"
                                    onClick={() => generateReport(true)}
                                >
                                    Изменить
                                </Button>
                            )}
                            <Button
                                type="primary"
                                onClick={() => generateReport()}
                            >
                                Сформировать в новой вкладке
                            </Button>
                            <Button
                                type="primary"
                                onClick={() => formPeriod(null)}
                                danger
                            >
                                Сбросить
                            </Button>
                        </Flex>
                    </>
                )) || <span />}
            </Flex>
        </ConfigProvider>
    );
});

export default ExcelPeriodSubtitle;
