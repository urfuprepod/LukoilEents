import { BigLoader } from "../../components/UI";
import { AddItemModal, EditableTable } from "../../components/Widgets";
import { createType, deleteType, getAllTypes } from "entities/Types/api";
import { dictionaryToOptions } from "entities/Types/helpers";
import { TitleWithCreateButton } from "features";
import { useFetch, useTriggerModalCached } from "hooks";
import { useFirstLoading } from "hooks/useFirstLoading";

const columns = [
    {
        title: "Наименование",
        dataIndex: "LocalName",
        editable: true,
        required: true,
    },
    {
        title: "Тип операции",
        dataIndex: "DraftSupplyPointEventOperationType",
        editable: true,
        required: true,
        options: dictionaryToOptions,
        render(object: any, record: any) {
            return object;
        },
    },
    {
        title: "Действия",
        dataIndex: "actions",
        editable: true,
    },
];

const TypesPage = () => {
    const { data, isLoading, trigger } = useFetch(getAllTypes);

    const [showed, changeShowed] = useTriggerModalCached();

    const firstLoading = useFirstLoading(isLoading);

    return (
        <>
            <TitleWithCreateButton
                title="Типы событий"
                needableMargin
                closeShowed={changeShowed}
            />
            {firstLoading ? (
                <BigLoader />
            ) : (
                <EditableTable
                    data={data}
                    columns={columns}
                    refetch={trigger}
                    actions={[
                        {
                            type: "delete",
                            action: async (data) => {
                                await deleteType(data.Id);
                            },
                        },
                    ]}
                />
            )}
            <AddItemModal
                title="Создание типа события"
                showed={showed}
                fields={columns.slice(0, -1)}
                closeShowed={changeShowed}
                onAccept={(data: any) => createType(data).then(trigger)}
                description="Введите данные для создания типа события и сохраните изменения"
            />
        </>
    );
};

export default TypesPage;
