import { UploadOutlined } from "@ant-design/icons";
import { Button, Upload } from "antd";
import { RcFile } from "antd/es/upload";
import { FC } from "react";

type Props = {
    title?: string;
    disabled?: boolean;
    multiple?: boolean;
    fileList?: RcFile[];
    modifiedFileList?: (files: RcFile[]) => void | false;
};
const HurricaneFile: FC<Props> = (props) => {
    const {
        title,
        fileList,
        multiple = false,
        modifiedFileList,
        disabled,
    } = props;

    return (
        <Upload
            disabled={disabled}
            multiple={multiple}
            fileList={fileList}
            onRemove={() => modifiedFileList?.([])}
            onChange={(files) => {
                const newFiles = files.fileList

                    .map((file) => file.originFileObj)
                    .filter((el) => el !== undefined) as RcFile[];

                // Обновляем состояние только если есть новые файлы
                if (newFiles.length > 0 && fileList) {
                    modifiedFileList?.([...fileList, ...newFiles]);
                }
                return false;
            }}
            beforeUpload={(file) => {
                // modifiedFileList?.([file]);
                return false;
            }}
        >
            <Button style={{ minHeight: 40 }} icon={<UploadOutlined />}>
                {title ?? "Выберите файл"}
            </Button>
        </Upload>
    );
};

export default HurricaneFile;
