import { Flex, Form, message } from "antd";
import Modal from "antd/es/modal/Modal";
import { AddButton, BigLoader } from "components/UI";
import { EditableColumnTypes } from "entities/EditableTable/Types";
import { getUserPositions } from "entities/Users/api";
import { usePositionForm, useEffectSkipFirstRender, useFetch } from "hooks";
import { FC, useMemo, useState } from "react";
import { CreatableForm } from "shared/components";
import { FormType } from "shared/types/mapping";
import { columns as cellColumns } from "entities/EditableTable/Constants";
import "./styles.css";
import { rtkHooks } from "app/store";

const cellFields = cellColumns.slice(0, -1);

type Props = {
    closeModal: () => void;
    type: FormType;
    onAccept: (data: any) => Promise<void>;
};
const MappingForm: FC<Props> = (props) => {
    const { closeModal, onAccept, type } = props;

    const { data: spItems, isLoading: spItemsLoading } =
        rtkHooks.useGetSpQuery(undefined);

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { data } = rtkHooks.useGetSpMappingQuery(undefined);
    const { data: users } = rtkHooks.useGetUsersQuery(undefined);
    const { data: mappedUsers } = useFetch(getUserPositions, null);
    const [_, columns] = usePositionForm(mappedUsers, data, users, spItems);

    const [form] = Form.useForm();

    useEffectSkipFirstRender(() => {
        if (!type) {
            form.resetFields();
        }
    }, type);

    const modalConfig = useMemo<{
        title: string;
        fields: EditableColumnTypes;
        localSaving: string[];
    } | null>(() => {
        if (!type) return null;
        if (type === "position") {
            return {
                title: "Создание позиции",
                fields: columns,
                localSaving: columns
                    .filter((el) => el.inLocalStorageStatus)
                    .map((item) => item.dataIndex),
            };
        }
        return {
            title: "Создание ячейки",
            fields: cellFields,
            localSaving: cellFields.reduce<string[]>((acc: string[], cur) => {
                if (!cur.inLocalStorageStatus) return acc;
                return acc.concat(cur.dataIndex);
            }, []),
        };
    }, [type, columns]);

    const [trigger, setTrigger] = useState<boolean>(true);
    useEffectSkipFirstRender(() => {
        if (!!type) {
            setTrigger((prev) => !prev);
        }
    }, type);

    function onSubmit() {
        form.validateFields()
            .then((data: any) => {
                setIsLoading(true);
                onAccept(data);
            })
            .then(() => {
                modalConfig?.localSaving.forEach((data) => {
                    window.localStorage.setItem(
                        data,
                        JSON.stringify(form.getFieldValue(data))
                    );
                });
            })
            .then(closeModal)
            .catch((_) => {
                message.error("Проверьте корректность заполненных полей");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }
    return (
        <Modal
            centered
            onCancel={closeModal}
            onClose={closeModal}
            open={!!type}
            width={1000}
            className="mapping-form"
            footer={false}
            title={modalConfig?.title ?? ""}
        >
            <Flex vertical gap={12}>
                {spItemsLoading ? (
                    <BigLoader staticHeight={386} />
                ) : (
                    <CreatableForm
                        trigger={trigger}
                        form={form}
                        fields={modalConfig?.fields ?? []}
                    />
                )}

                <AddButton
                    disabled={isLoading || spItemsLoading}
                    className={"modal__button"}
                    onClick={onSubmit}
                >
                    Создать
                </AddButton>
            </Flex>
        </Modal>
    );
};

export default MappingForm;
