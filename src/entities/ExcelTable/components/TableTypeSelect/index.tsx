import { useActions, useAppSelector } from "app/hooks";
import React, {
    FC,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
} from "react";
import { HurricaneSelect } from "shared/components";
import { REPORT_TYPE_DICTIONARY } from "shared/constants/is-energy";
import { MakeTableActiveParams } from "shared/types/is-energy";
import { rtkHooks } from "app/store";
import { AXIS_PARAMS } from "entities/ExcelTable/constants";

type Props = {
    isLoading: boolean;
    makeTableActive: (params: MakeTableActiveParams) => void;
    actualAxisParam: AXIS_PARAMS;
};

const TableTypeSelect: FC<Props> = React.memo((props) => {
    const { activeIndex } = useAppSelector((state) => state.Excel);
    const { setActiveType: setActiveGlobalType } = useActions();
    const { makeTableActive, isLoading, actualAxisParam } = props;

    const { data: axis, isLoading: isAxisLoading } =
        rtkHooks.useGetAxisQuery(undefined);

    const actualAxis = useMemo(() => {
        if (!axis) return [];
        const actual = Object.entries(axis).find(
            ([key, _]) => key === actualAxisParam
        )?.[1];
        if (!actual) return [];
        return actual.map((el) => ({
            value: el,
            label: REPORT_TYPE_DICTIONARY[el] ?? el,
        }));
    }, [axis, actualAxisParam]);

    function onMakingTableActive(type: string) {
        if (type !== activeType) {
            setActiveType(type);
            if (activeIndex) {
                const actualTable = activeIndex.dtos.find(
                    (el) => el.ReportTemplateTableType === type
                );
                makeTableActive({
                    tableType: type,
                    reportTemplateId: activeIndex.rate,
                    needCreatingBefore: !actualTable,
                    tableId: actualTable?.Id ?? undefined,
                });
            }
        }
    }

    const [activeType, setActiveType] = useState<string>(
        actualAxis?.[0]?.value ?? ""
    );
    useLayoutEffect(() => {
        if (!activeIndex) return setActiveType(actualAxis?.[0]?.value ?? "");
        return setActiveType(
            activeIndex.dtos.find((el) => el.IsActive)
                ?.ReportTemplateTableType ??
                actualAxis?.[0]?.value ??
                ""
        );
    }, [activeIndex, actualAxis]);

    useEffect(() => {
        setActiveGlobalType(
            activeType ? REPORT_TYPE_DICTIONARY[activeType] : null
        );
    }, [activeType]);

    const statusByActiveIndex = useMemo(() => {
        if (!activeIndex)
            return {
                value: null,
                options: [],
                label: "Представление отчета (требуется активный отчет)",
                isDisabled: true,
            };
        return {
            value: activeType,
            options: actualAxis,
            isDisabled: false,
            label: "Представление отчета",
        };
    }, [actualAxis, activeIndex, activeType]);

    return (
        <>
            <HurricaneSelect
                minWidth={220}
                loading={isAxisLoading}
                label={statusByActiveIndex.label}
                disabled={statusByActiveIndex.isDisabled || isLoading || !axis}
                value={statusByActiveIndex.value}
                onChange={onMakingTableActive}
                options={statusByActiveIndex.options}
            />
        </>
    );
});

export default TableTypeSelect;
