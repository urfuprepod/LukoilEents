import { Input, InputProps } from "antd";
import { FC } from "react";
import "./styles.scss";
import classNames from "classnames";

const HurricaneInput: FC<InputProps & { isLukoil?: boolean, noStrictMinHeight?: boolean }> = (props) => {
    const { className, isLukoil, noStrictMinHeight, ...rest } = props;

    return (
        <Input
            className={classNames("hurricane-input", className, {
                lukoil: isLukoil,
                simpleHeight: !!noStrictMinHeight
            })}
            {...rest}
        />
    );
};

export default HurricaneInput;
