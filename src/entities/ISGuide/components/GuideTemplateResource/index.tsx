import classNames from "classnames";
import { FC } from "react";
import styles from "./styles.module.css";

type Props = {
    name: string;
    isError: boolean;
};

const GuideTemplateResource: FC<Props> = (props) => {
    const { name, isError } = props;

    return (
        <div
            className={classNames(styles.resource, { [styles.error]: isError })}
        >
            {name}
        </div>
    );
};

export default GuideTemplateResource;
