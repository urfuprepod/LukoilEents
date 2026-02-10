import { useMemo } from "react";
import {
    createAuthority,
    getAuthorities,
    parseUserName,
} from "entities/Users/api";
import { useFetch, useFilters, useTriggerModalCached } from "hooks";
import { createAuthorityArguments, IAuthority } from "entities/Users/types";
import { AddItemModal, EditableTable } from "../../components/Widgets";
import { TitleWithCreateButton } from "features";
import { useFirstLoading } from "hooks/useFirstLoading";
import { BigLoader, Filters } from "../../components/UI";
import { roles } from "shared/constants/mapping";
import { IFilter } from "shared/types/filters";
import { rtkHooks } from "app/store";

interface IUserWithObjects extends IAuthority {
    objects: { key: string; value: number }[];
    Id: number;
}

const MappingUserObjectpage = () => {
    const { data: users, isLoading, trigger } = useFetch(getAuthorities);

    const { data: spItems, isLoading: spLoading } =
        rtkHooks.useGetSpQuery(undefined);

    const { data: allUsers, isLoading: usersLoading } =
        rtkHooks.useGetUsersQuery(undefined);

    const mappedAllUsers = useMemo(() => {
        if (!allUsers) return [];
        return allUsers.map((user) => ({
            key: parseUserName(user),
            value: user.Login,
        }));
    }, [allUsers]);

    async function onCreateAuthority(data: createAuthorityArguments) {
        createAuthority(data)
            .finally(trigger)
            .catch(() => {
                console.error("Ошибка создания роли");
            });
    }

    const [showed, changeShowed] = useTriggerModalCached();

    const isMainLoading = useFirstLoading(
        isLoading || spLoading || usersLoading
    );

    const filtersConfig = useMemo<IFilter[]>(() => {
        return [
            {
                name: "UserLogin",
                type: "Dropdown",
                placeholder: "Пользователи",
                options: mappedAllUsers,
            },
            {
                name: "Role",
                placeholder: "Роли",
                type: "Dropdown",
                options: roles,
            },
        ];
    }, [users]);

    const { filter, updateFilters } = useFilters(filtersConfig);

    const config = useMemo(() => {
        if (!(users?.length || spItems?.length)) return null;
        if (!users || !allUsers) return null;

        const objectItems = spItems ?? [];

        const parsedObjects = objectItems.map((item) => ({
            key: item.Name,
            value: item.Id,
        }));

        const usersWithObjects = users.reduce<IUserWithObjects[]>(
            (acc, cur, id) => {
                if (
                    !Object.entries(filter).every(([key, value]) => {
                        if (value === null) return true;
                        return (
                            cur[key as keyof IAuthority] === undefined ||
                            cur[key as keyof IAuthority] === value
                        );
                    })
                )
                    return acc;
                const objects = objectItems
                    .filter((item) => item.Id === cur.SupplyPointId)
                    .map((item) => ({ key: item.Name, value: item.Id }));
                return [...acc, { ...cur, objects, Id: id }];
            },
            []
        );

        return {
            data: usersWithObjects,
            columns: [
                {
                    title: "Логин пользователя",
                    dataIndex: "UserLogin",
                    options: mappedAllUsers,
                },
                {
                    title: "Установка",
                    dataIndex: "objects",
                    options: parsedObjects,
                    multiple: true,
                    render: (objects: { key: string; value: number }[]) =>
                        objects.map((el) => el.key).join(", "),
                },
                {
                    title: "Роль пользователя",
                    dataIndex: "Role",
                    options: roles,
                    multiple: true,
                },
                {
                    title: "Действия",
                    dataIndex: "actions",
                    editable: true,
                },
            ],
        };
    }, [users, spItems, filter, mappedAllUsers]);

    if (isMainLoading) return <BigLoader />;
    if (!config) return null;
    return (
        <>
            <TitleWithCreateButton
                title="Мэппинг доступов к объектам"
                closeShowed={changeShowed}
            />
            <Filters
                title="Фильтр"
                value={filter}
                filters={filtersConfig}
                onChangeFilters={updateFilters}
            />
            <EditableTable
                data={config.data}
                columns={config.columns}
                actions={[
                    {
                        type: "delete",
                        action: async (_) => {
                            alert("Я удалился!");
                        },
                    },
                ]}
            />
            <AddItemModal
                title="Создание связи"
                showed={showed}
                fields={config.columns.slice(0, -1)}
                closeShowed={changeShowed}
                onAccept={onCreateAuthority}
                description="Введите данные для создания связи и сохраните изменения"
            />
        </>
    );
};

export default MappingUserObjectpage;
