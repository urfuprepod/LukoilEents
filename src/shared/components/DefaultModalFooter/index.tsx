import { Button, ConfigProvider, Flex } from "antd";
import styles from "./styles.module.scss";
import { FC, useMemo } from "react";

type OptionButton = {
    text: string;
    onClick?: () => void;
    type?: "primary" | "default";
};
type Props = {
    onAccept: () => void;
    onReject: () => void;
    acceptText?: string;
    rejectText?: string;
    optionButtons?: OptionButton[];
};
const DefaultModalFooter: FC<Props> = (props) => {
    const { onAccept, onReject, acceptText, rejectText, optionButtons } = props;

    const validatedOptionButtons = useMemo<OptionButton[]>(() => {
        if (!optionButtons?.length) return [];
        return optionButtons.filter((el) => !!el.text);
    }, [optionButtons]);

    return (
        <ConfigProvider
            theme={{
                components: {
                    Button: {
                        defaultBg: "whiter",
                        defaultActiveColor: "#ed1a3b",
                        defaultActiveBorderColor: "#ed1a3b",
                        defaultHoverBorderColor: "#ed1a3b",
                        defaultHoverColor: "#ed1a3b",
                        primaryColor: "white",
                        colorPrimary: "#ed1a3b",
                        colorPrimaryHover: "brown",
                    },
                },
            }}
        >
            <Flex
                align="center"
                justify="flex-end"
                gap={8}
                className={styles["footer"]}
            >
                <Button
                    onClick={onAccept}
                    className={styles["sub-button"]}
                    type="primary"
                >
                    {acceptText ?? "Принять"}
                </Button>
                {validatedOptionButtons.map((button, id) => (
                    <Button
                        key={id}
                        className={styles["sub-button"]}
                        type={button.type ?? "primary"}
                        onClick={button.onClick}
                    >
                        {button.text}
                    </Button>
                ))}
                <Button
                    type="default"
                    onClick={onReject}
                    className={styles["sub-button"]}
                >
                    {rejectText ?? "Отклонить"}
                </Button>
            </Flex>
        </ConfigProvider>
    );
};

export default DefaultModalFooter;
