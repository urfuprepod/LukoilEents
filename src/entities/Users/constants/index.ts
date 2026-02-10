import { FormInstance } from "antd";
import { EditableColumnTypes } from "entities/EditableTable/Types";

function generateDisplayName(form: FormInstance<any>) {
    const { LastName, FirstName, Patronymic } = form.getFieldsValue();
    if (!LastName) return;
    const str = `${LastName} ${FirstName ? FirstName[0] + "." : ""}${
        Patronymic ? Patronymic[0] + "." : ""
    }`;
    form.setFieldValue("DisplayName", str);
}

const columns: EditableColumnTypes = [
    {
        title: "Логин",
        dataIndex: "Login",
        editable: true,
        required: true,
        width: "12%",
    },
    {
        title: "Email",
        dataIndex: "Email",
        editable: true,
        required: true,
        width: "12%",
    },
    {
        title: "Фамилия",
        dataIndex: "LastName",
        width: "14%",
        editable: true,
        required: true,
        onBlur: generateDisplayName,
    },
    {
        title: "Имя",
        width: "14%",
        dataIndex: "FirstName",
        editable: true,
        required: true,
        onBlur: generateDisplayName,
    },
    {
        title: "Отчество",
        dataIndex: "Patronymic",
        width: "14%",
        editable: true,
        onBlur: generateDisplayName,
    },
    {
        title: "Отображаемое имя",
        width: "15%",
        dataIndex: "DisplayName",
        editable: true,
        required: true,
    },
];

export const viewColumns = columns.concat({
    title: "Действия",
    width: "8%",
    dataIndex: "actions",
    editable: true,
});

export const creatingColumns = columns.concat({
    title: "Пароль",
    dataIndex: "Password",
    width: "10%",
    editable: true,
    required: true,
});
