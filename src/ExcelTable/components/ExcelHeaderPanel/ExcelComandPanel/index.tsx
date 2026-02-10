import { SettingOutlined } from "@ant-design/icons";
import { Button, Flex, Tooltip } from "antd";
import React, { FC } from "react";
import styles from "../settings.module.css";
import ExcelFontSizePanel from "../ExcelFontSizePanel";
import ActionFilter from "./ActionFilter";
import { ModalMode } from "../ExcelTablePanelModal/utils/types";

type Props = {
    callSettings: (mode: ModalMode) => void;
};

const ExcelCommandPanel: FC<Props> = React.memo((props) => {
    const { callSettings } = props;

    return (
        <Flex
            align="center"
            gap={30}
            justify="space-between"
            className={styles.command}
        >
            <Flex gap={10} align="center">
                <Tooltip title="Настройки" style={{ flex: "0 0 32px" }}>
                    <Button
                        style={{ flex: "0 0 32px" }}
                        onClick={() => callSettings("Settings")}
                        icon={<SettingOutlined />}
                    />
                </Tooltip>
                <ExcelFontSizePanel />
                <ActionFilter />
            </Flex>
        </Flex>
    );
});

export default ExcelCommandPanel;
