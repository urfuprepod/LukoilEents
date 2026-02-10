import { Flex } from "antd";
import { useDebounce } from "app/hooks";
import { rtkHooks } from "app/store";
import { BigLoader } from "components/UI";
import { AddItemModal, EditableTable } from "components/Widgets";
import { creatingColumns, viewColumns } from "entities/Users/constants";
import { IUser } from "entities/Users/types";
import { TitleWithCreateButton } from "features";
import { useFilters } from "hooks";
import { Pencil } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SearchInput } from "shared/components";

const CreatingUsersPage = () => {
    const activeUser = useRef<IUser | null>(null);

    const [isCreating, setIsCreating] = useState(false);
    const changeCreating = useCallback(() => {
        activeUser.current = null;
        setIsCreating((prev) => !prev);
    }, [setIsCreating]);

    const { data, isLoading } = rtkHooks.useGetUsersQuery(undefined);
    const [createUser] = rtkHooks.useSetUserMutation();
    const [deleteUser] = rtkHooks.useDeleteUserMutation();
    const [editUser] = rtkHooks.useEditUserMutation();
    const [editPassword] = rtkHooks.useEditPasswordMutation();

    const { filter, updateFilters } = useFilters([
        { name: "search", type: "Input" },
    ]);
    const [filterValue, setFilterValue] = useState<string>(
        typeof filter.search === "string" ? filter.search : ""
    );
    const debouncedSearchPattern = useDebounce(filterValue);

    const filteredData = useMemo<IUser[]>(() => {
        if (!data) return [];
        if (!debouncedSearchPattern) return data;
        return data.filter((el) => {
            const lowerPatern = debouncedSearchPattern.toLowerCase();
            const { LastName, FirstName, Patronymic, Email, Login } = el;
            return [LastName, FirstName, Patronymic, Email, Login].some(
                (pattern) =>
                    pattern && pattern.toLowerCase().includes(lowerPatern)
            );
        });
    }, [debouncedSearchPattern, data]);

    useEffect(() => {
        updateFilters("search", debouncedSearchPattern);
    }, [debouncedSearchPattern]);

    const textConfig = useMemo(() => {
        if (activeUser.current === null)
            return {
                title: "Создание пользователя",
                description:
                    "Введите данные для создания пользователя и сохраните изменения",
                action: async (data: any) => {
                    await createUser(data);
                },
            };
        return {
            title: "Редактирование пользователя",
            description:
                "Введите данные для редикатирования пользователя и сохраните изменения",
            buttonTitle: "Сохранить",
            action: async (data: any) => {
                const actual = activeUser.current?.Id ?? 1;
                await editPassword({
                    UserId: actual,
                    Password: data.Password,
                });
                await editUser({ ...data, Id: actual });
                setIsCreating(false);
            },
        };
    }, [activeUser.current]);

    if (isLoading) return <BigLoader />;
    return (
        <>
            <TitleWithCreateButton
                title="Пользователи"
                closeShowed={changeCreating}
                needableMargin
            />
            <Flex vertical gap={16}>
                <SearchInput
                    className="search"
                    value={filterValue}
                    placeholder="Поиск по логину и ФИО"
                    onChange={(e) => setFilterValue(e.target.value)}
                />
                <EditableTable
                    data={filteredData}
                    actions={[
                        {
                            type: "acapulco",
                            icon: (
                                <Pencil
                                    width={20}
                                    height={20}
                                    color="#4B5768"
                                />
                            ),
                            action: async (data) => {
                                activeUser.current = data;
                                setIsCreating(true);
                            },
                        },
                        {
                            type: "delete",
                            action: async (data) => {
                                await deleteUser(data.Id);
                            },
                        },
                    ]}
                    columns={viewColumns}
                />
            </Flex>

            <AddItemModal
                title={textConfig.title}
                showed={isCreating}
                fields={creatingColumns}
                defaultValues={activeUser.current ?? {}}
                closeShowed={changeCreating}
                onAccept={textConfig.action}
                description={textConfig.description}
                buttonTitle={textConfig.buttonTitle}
            />
        </>
    );
};

export default CreatingUsersPage;
