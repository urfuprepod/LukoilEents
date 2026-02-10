import { AddItemModal, EditableTable } from "../../components/Widgets";
import { useMemo } from "react";
import {
    createTablePosition,
    deleteTablePosition,
    editTablePosition,
} from "entities/Positions/api";
import { TableUsersPosition } from "entities/Positions/types";
import { getUserPositions } from "entities/Users/api";
import { IPositionUsers } from "entities/Users/types";
import { TitleWithCreateButton } from "features";
import {
    usePositionForm,
    useFetch,
    useFilters,
    useTriggerModalCached,
} from "hooks";
import { BigLoader, Filters } from "../../components/UI";
import { useFirstLoading } from "hooks/useFirstLoading";
import { IFilter } from "shared/types/filters";
import { rtkHooks } from "app/store";

const CellPage = () => {
    const { data: spItems, isLoading: spLoading } =
        rtkHooks.useGetSpQuery(undefined);

    const {
        data,
        refetch: trigger,
        isLoading: positionsLoading,
    } = rtkHooks.useGetSpMappingQuery(undefined);

    const { data: users, isLoading: usersLoading } =
        rtkHooks.useGetUsersQuery(undefined);
    const { data: mappedUsers, trigger: refetchMapping } = useFetch(
        getUserPositions,
        null
    );
    const { data: usersList } = rtkHooks.useGetUsersQuery(undefined);

    function findMappedUsersById(id: number): IPositionUsers[] {
        let users: IPositionUsers[] = [];
        if (mappedUsers) {
            const elem = mappedUsers[id];
            if (elem) users = elem;
        }
        return users;
    }

    const [dataWithUsers, columns] = usePositionForm(
        mappedUsers,
        data,
        users,
        spItems
    );

    const [showed, changeShowed] = useTriggerModalCached();

    const filterConfig = useMemo<IFilter[]>(() => {
        return [
            {
                name: "SpId",
                type: "Dropdown",
                placeholder: "Объект",
                options:
                    spItems?.map((el) => ({
                        key: el.Name,
                        value: el.Id.toString(),
                    })) ?? [],
            },
            {
                name: "Facility",
                type: "Input",
                placeholder: "Установка",
            },
            {
                name: "Position",
                type: "Input",
                placeholder: "Позиция",
            },
            {
                name: "users",
                type: "Dropdown",
                placeholder: "Пользователи",
                isMulti: true,
                options:
                    (usersList ?? [])?.map((el) => ({
                        key: el.LastName,
                        value: el.Id.toString(),
                    })) ?? [],
            },
        ];
    }, [spItems, usersList]);

    const { filter, updateFilters } = useFilters([
        { name: "search", type: "Input" },
        ...filterConfig,
    ]);

    const parsedDataWithUsers = useMemo<TableUsersPosition[]>(() => {
        return dataWithUsers.filter((el) => {
            return (
                Object.entries(filter).every(([key, value]) => {
                    if (!value || key === "search") return true;
                    const current = el[key as keyof TableUsersPosition];
                    return (
                        (typeof current === "number" && current === +value) ||
                        (typeof current === "string" &&
                            current
                                .toLowerCase()
                                .includes((value as string).toLowerCase())) ||
                        (Array.isArray(current) &&
                            Array.isArray(value) &&
                            (!value.length ||
                                current.some((el) =>
                                    value.includes(String(el))
                                )))
                    );
                }) &&
                [el.Position, el.SupplyPointName, el.Facility].some((sub) =>
                    sub && sub
                        .toLowerCase()
                        .includes((filter.search as string).toLowerCase())
                )
            );
        });
    }, [filter, dataWithUsers]);


    const isLoading = useFirstLoading(
        [spLoading, usersLoading, positionsLoading].some((el) => el)
    );
    if (isLoading) return <BigLoader />;
    if (!spItems || !users) return null;
    return (
        <>
            <TitleWithCreateButton
                title="Позиции (агрегаты)"
                filter={filter.search as string}
                updateString={(val) => updateFilters("search", val)}
                closeShowed={changeShowed}
            />
            <Filters
                title="Фильтр"
                value={filter}
                filters={filterConfig}
                onChangeFilters={updateFilters}
            />
            <EditableTable
                data={parsedDataWithUsers}
                refetch={async () => {
                    trigger();
                }}
                actions={[
                    {
                        type: "edit",
                        action: async (data) => {
                            const users = findMappedUsersById(data.Id);
                            await editTablePosition(
                                data,
                                users.map((el) => ({
                                    id: el.Id,
                                    mappedId:
                                        el.UserSupplyPointPositionMappingId,
                                }))
                            ).then(refetchMapping);
                        },
                    },
                    {
                        type: "delete",
                        action: async (data) => {
                            const users = findMappedUsersById(data.Id);
                            await deleteTablePosition(
                                data,
                                users.map(
                                    (el) => el.UserSupplyPointPositionMappingId
                                )
                            );
                        },
                    },
                ]}
                columns={[
                    ...columns,
                    {
                        title: "Действия",
                        width: "8%",
                        dataIndex: "actions",
                        editable: true,
                    },
                ]}
            />
            <AddItemModal
                title="Создание позиции"
                showed={showed}
                fields={columns}
                closeShowed={changeShowed}
                onAccept={(data: any) =>
                    createTablePosition(data)
                        .then(refetchMapping)
                        .then(() => {
                            trigger();
                        })
                }
                description="Введите данные для создания позиции и сохраните изменения"
            />
        </>
    );
};

export default CellPage;
