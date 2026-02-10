import { Button } from "antd";
import React, { FC, useState } from "react";

type Props = Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "type" | "onClick"
> & {
    type?: "link" | "text" | "default" | "primary" | "dashed" | undefined;
    onClick?: (
        e: React.MouseEvent<HTMLButtonElement, MouseEvent>
    ) => Promise<any>;
};

const CallbackButton: FC<Props> = (props) => {
    function onActionClick(e: React.MouseEvent<HTMLButtonElement, MouseEvent>) {
        if (onClick) {
            setDisabled(true);
            onClick(e).finally(() => {
                setDisabled(false);
            });
        }
    }

    const { onClick, disabled: propsDisabled, ...rest } = props;
    const [disabled, setDisabled] = useState(false);

    return (
        <Button
            disabled={propsDisabled || disabled}
            onClick={onActionClick}
            {...rest}
        />
    );
};

export default CallbackButton;
