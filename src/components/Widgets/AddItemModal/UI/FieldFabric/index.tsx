import { NumberInput } from "../../../../../components/UI";
import { Checkbox, Input, Select } from "antd";
import React, { FC, useMemo } from "react";
import { EditableColumnTypes } from "entities/EditableTable/Types";

const { Option } = Select;
type Props = {
    field: EditableColumnTypes[number];
};

const FieldFabric: FC<Props> = ({ field }) => {
    const type = useMemo<string | undefined>(() => {
        if (field.options?.length) return "select";
        return field.type;
    }, [field]);

    {
        switch (type) {
            case "select":
                return (
                    <Select
                        optionFilterProp="children"
                        allowClear
                        placeholder={field.title as string}
                    >
                        {field.options?.map((option) => (
                            <Option value={option.value} key={option.key}>
                                {option.key}
                            </Option>
                        ))}
                    </Select>
                );
            case "number":
                return <NumberInput placeholder={field.title as string} />;
            case "checkbox":
                return <Checkbox />;
            default:
                return <Input placeholder={field.title as string} />;
        }
    }
};

export default FieldFabric;
