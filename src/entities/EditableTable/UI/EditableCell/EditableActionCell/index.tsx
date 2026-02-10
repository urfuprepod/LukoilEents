import { FC, useState } from "react";
import { IActionItem } from "entities/EditableTable/Types/actionCell";
import EditableActionButton from "../EditableActionButton";
import { Space } from "antd";

type Props = {
    actions: IActionItem[];
};

const EditableActionCell: FC<Props> = (props) => {
    const { actions } = props;

    const [disabled, setDisabled] = useState<boolean>(false);
    const updateDisable = (value: boolean) => {
        setDisabled(value);
    };

    return (
        <td>
            <Space size={8} wrap style={{justifyContent: 'center'}} align="center">
                {actions.map((el) => (
                    <EditableActionButton
                        item={el}
                        key={el.type}
                        disabled={disabled}
                        updateDisable={updateDisable}
                    />
                ))}
            </Space>
        </td>
    );
};

export default EditableActionCell;
