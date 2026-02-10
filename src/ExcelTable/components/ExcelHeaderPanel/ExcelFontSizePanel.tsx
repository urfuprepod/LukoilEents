import { NumberInput } from "components/UI";
import { FC } from "react";
import styles from "./settings.module.css";
import { Flex } from "antd";
import { useActions, useAppSelector } from "app/hooks";

const ExcelFontSizePanel: FC = () => {
    const { fontSize } = useAppSelector((state) => state.Excel);
    const { setFontSize } = useActions();

    const numberedFontSize = +fontSize;

    const onButtonClick = (value: number) => {
        if (value < 1) {
            setFontSize("1");
            return;
        }
        setFontSize(String(value));
    };

    return (
        <Flex align="center" gap={7}>
            <button
                onClick={() => onButtonClick(numberedFontSize - 1)}
                className={styles["font-button"]}
            >
                -
            </button>
            <NumberInput
                className={styles["font-input"]}
                value={fontSize}
                onChange={setFontSize}
            />
            <button
                onClick={() => onButtonClick(numberedFontSize + 1)}
                className={styles["font-button"]}
            >
                +
            </button>
        </Flex>
    );
};

export default ExcelFontSizePanel;
