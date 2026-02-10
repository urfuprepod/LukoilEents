import { AddItemModal, EditableTable } from "../../components/Widgets";
import { useCallback, useMemo, useRef, useState } from "react";
import { createCell, getCells } from "entities/MappingPositionsCell/api";
import {
    createCellMappings,
    deleteCellMappings,
    getCellMappings,
    updateCellMappings,
} from "entities/MappingPositionsCell/api/mapTable";
import { ParsedCells } from "entities/MappingPositionsCell/Types";
import { TitleWithCreateButton } from "features";
import { useFetch, useFilters } from "hooks";
import { measurements } from "shared/constants/mapping";
import { useFirstLoading } from "hooks/useFirstLoading";
import { BigLoader, Filters } from "../../components/UI";
import { EditableColumnTypes } from "entities/EditableTable/Types";
import { IFilter } from "shared/types/filters";
import { ICellMapping } from "entities/MappingPositionsCell/Types/mapPositions";
import { getPositions } from "shared/api";
import { ISupplyPointCell } from "services/tableMappings/cellMappingSlice";
import { MappingForm } from "widgets/Mapping";
import { FormType } from "shared/types/mapping";
import { createTablePosition } from "entities/Positions/api";
import { callSuccess } from "shared/helpers";

type GroupedCells = {
    input: ParsedCells[];
    output: ParsedCells[];
};

const MappingCellPage = () => {
    const ref = useRef(null);

    const {
        data: cells,
        isLoading: cellsLoading,
        trigger: cellRefetch,
    } = useFetch(getCells, null);

    const parsedCells = useMemo<GroupedCells>(() => {
        if (!cells?.length)
            return {
                input: [],
                output: [],
            };

        return cells.reduce<GroupedCells>(
            (acc: GroupedCells, cur: ISupplyPointCell) => {
                const parsed = {
                    value: cur.Id,
                    key: `${cur.FriendlyName}${
                        cur.Comment ? ` (${cur.Comment})` : ""
                    }`,
                };
                if (cur.Type === "INPUT") {
                    acc.input.push(parsed);
                } else if (cur.Type === "OUTPUT") {
                    acc.output.push(parsed);
                }
                return acc;
            },
            {
                input: [],
                output: [],
            }
        );
    }, [cells]);
    const { data: positions, trigger: positionsRefetch } = useFetch(
        getPositions,
        null
    );
    const parsedPositions = useMemo(() => {
        if (!positions) return [];
        return positions.map((position) => ({
            key: `${position.Position} (${position.SupplyPointName})`,
            value: position.SupplyPointMappingId,
        }));
    }, [positions]);

    const {
        data,
        trigger,
        isLoading: mappingLoading,
    } = useFetch(getCellMappings);

    const [showed, setShowed] = useState<boolean>(false);
    const [isCreatingMode, setIsCreatingMode] = useState<boolean>(false);

    const toggleCreatingMode = useCallback(() => {
        setIsCreatingMode((prev) => !prev);
    }, [setIsCreatingMode]);

    const changeShowed = useCallback(() => {
        setShowed((prev) => !prev);
    }, [setShowed]);
    const [formType, setFormType] = useState<FormType>(null);

    const onChangeType = (type: FormType) => {
        setFormType(type);
    };

    const onAcceptMappingForm = async (data: any) => {
        if (!formType) return;
        if (formType === "position") {
            const id = await createTablePosition(data);
            await positionsRefetch();
            if (id > -1) {
                //@ts-ignore
                ref.current.changeField(-1, "TargetSupplyPointPositionId", id);
                // ref.current.setValue("TargetSupplyPointPositionId", id);
            }
        } else {
            const item = await createCell(data);
            await cellRefetch();
            if (item?.Type === "INPUT") {
                //@ts-ignore
                ref.current.changeField(-1, "TargetSupplyPointCellId", id);
                // ref.current.setValue("TargetSupplyPointCellId", item.Id);
            }
        }
    };

    const onCreatingSuccess = async (data: ICellMapping): Promise<void> => {
        const res = await updateCellMappings(data);
        if (res === "creating") {
            callSuccess("Успешно создано");
        }
    };

    const columns = useMemo<EditableColumnTypes>(() => {
        return [
            {
                title: "Ячейка ввод",
                dataIndex: "TargetSupplyPointCellId",
                editable: true,
                required: true,
                inLocalStorageStatus: "write",
                width: "17%",
                onAddElem: () => setFormType("cell"),
                options: parsedCells.input,
                render(value: number) {
                    const item = parsedCells.input?.find(
                        (el) => el.value === +value
                    );
                    if (!item) return "Неизвестно";
                    return item.key;
                },
            },
            {
                title: "Позиция ввод",
                dataIndex: "TargetSupplyPointPositionId",
                editable: true,
                required: true,
                width: "13%",
                inLocalStorageStatus: "write",
                options: parsedPositions,
                onAddElem: () => setFormType("position"),
                render(value: number) {
                    const item = parsedPositions?.find(
                        (el) => el.value === +value
                    );
                    if (!item) return "Неизвестно";
                    return item.key;
                },
            },
            {
                title: "Позиция питания",
                dataIndex: "SourceSupplyPointPositionId",
                editable: true,
                width: "13%",
                required: true,
                options: [...parsedPositions].reverse(),
                render(value: number) {
                    const item = parsedPositions?.find(
                        (el) => el.value === +value
                    );
                    if (!item) return "Неизвестно";
                    return item.key;
                },
            },

            {
                title: "Ячейка питания",
                dataIndex: "SourceSupplyPointCellId",
                editable: true,
                width: "17%",
                required: true,
                options: parsedCells.output,
                render(value: number) {
                    const item = parsedCells.output?.find(
                        (el) => el.value === +value
                    );
                    if (!item) return "Неизвестно";
                    return item.key;
                },
            },

            {
                title: "Мощность",
                width: "7%",
                dataIndex: "InstCapacity",
                editable: true,
                required: true,
                type: "number",
            },
            {
                title: "Коэффициент апробации резерва",
                width: "8%",
                dataIndex: "ReserveTestAdditionalRatio",
                editable: true,
                required: true,
                type: "number",
                render(value: number) {
                    return `${value}%`;
                },
            },
            {
                title: "Ед. измерения",
                dataIndex: "EnergyAmountUnit",
                width: "8%",
                editable: true,
                required: true,
                options: measurements,
            },
            {
                title: "По умолчанию?",
                dataIndex: "IsDefault",
                editable: true,
                width: "5%",
                defaultValue: true,
                type: "checkbox",
                render(value?: boolean) {
                    return value ? "Да" : "Нет";
                },
            },
            {
                title: "Описание",
                dataIndex: "Description",
                width: "12%",
                editable: true,
            },
            {
                title: "Действия",
                width: "6%",
                dataIndex: "actions",
                editable: true,
            },
        ];
    }, [parsedPositions, parsedCells]);

    const filterConfig = useMemo<IFilter[]>(() => {
        const parsedActual = parsedPositions.map((el) => ({
            ...el,
            value: el.value.toString(),
        }));
        const actualInputCells = parsedCells.input.map((el) => ({
            ...el,
            value: el.value.toString(),
        }));
        const actualOutputCells = parsedCells.output.map((el) => ({
            ...el,
            value: el.value.toString(),
        }));

        return [
            {
                name: "TargetSupplyPointPositionId",
                type: "Dropdown",
                placeholder: "Позиция ввод",
                options: parsedActual ?? [],
            },
            {
                name: "TargetSupplyPointCellId",
                type: "Dropdown",
                placeholder: "Ячейка ввод",
                options: actualInputCells,
            },
            {
                name: "SourceSupplyPointCellId",
                type: "Dropdown",
                placeholder: "Ячейка питания",
                options: actualOutputCells,
            },
            {
                name: "SourceSupplyPointPositionId",
                type: "Dropdown",
                placeholder: "Позиция питания",
                options: parsedActual,
            },
        ];
    }, [parsedPositions, parsedCells]);

    const { filter, updateFilters } = useFilters([
        { name: "search", type: "Input" },
        ...filterConfig,
    ]);
    const filteredData = useMemo<ICellMapping[]>(() => {
        if (!data) return [];

        return data.filter((el) => {
            return (
                Object.entries(filter).every(([key, value]) => {
                    if (!value || key === "search") return true;
                    return value == el[key as keyof ICellMapping];
                }) &&
                [el.SourceSupplyPointName, el.TargetSupplyPointName].some(
                    (sub) =>
                        sub
                            .toLowerCase()
                            .includes((filter.search as string).toLowerCase())
                )
            );
        });
    }, [filter, data]);

    const isMainLoading = useFirstLoading(mappingLoading || cellsLoading);

    if (isMainLoading) return <BigLoader />;

    return (
        <>
            <TitleWithCreateButton
                title={"Мэппинг ячеек"}
                buttonTitle={"Добавить"}
                filter={filter.search as string}
                updateString={(val) => updateFilters("search", val)}
                isCreatingMode={isCreatingMode}
                closeShowed={toggleCreatingMode}
            />
            <Filters
                title="Фильтр"
                value={filter}
                filters={filterConfig}
                onChangeFilters={updateFilters}
            />
            <EditableTable
                columns={columns}
                isCreatingMode={isCreatingMode}
                closeCreatingMode={() => setIsCreatingMode(false)}
                data={filteredData}
                ref={ref}
                refetch={trigger}
                actions={[
                    {
                        type: "edit",
                        action: onCreatingSuccess,
                    },
                    {
                        type: "delete",
                        action: deleteCellMappings,
                    },
                ]}
            />
            <MappingForm
                type={formType}
                closeModal={() => onChangeType(null)}
                onAccept={onAcceptMappingForm}
            />
            <AddItemModal
                title="Создание мэппинга"
                showed={showed}
                fields={columns.slice(0, -1)}
                closeShowed={changeShowed}
                onAccept={async (data: any) => {
                    await createCellMappings(data).then(trigger);
                }}
                description="Введите данные для создания связи позиции с ячейкой и сохраните изменения"
            />
        </>
    );
};

export default MappingCellPage;
