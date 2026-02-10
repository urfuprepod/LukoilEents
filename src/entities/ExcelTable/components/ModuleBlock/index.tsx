import React, { FC } from "react";
import styles from "./styles.module.css";
import classNames from "classnames";
import { Flex } from "antd";

import ModuleLink from "./ModuleLink";
import { ITableLink } from "entities/ExcelTable/types";

type Props = {
    className?: string;
    itemLink: ITableLink;
};

const ModuleBlock: FC<Props> = (props) => {
    const { className, itemLink } = props;

    return (
        <div className={classNames(className, "animated", styles.module)}>
            <Flex gap={10} align="center">
                {React.cloneElement(itemLink.Icon)}
                <h6 className={styles.module__title}>{itemLink.name}</h6>
            </Flex>
            <Flex vertical gap={5} align="start">
                {itemLink.children.map((el) => (
                    <ModuleLink
                        action={el.onClick}
                        key={el.name}
                        name={el.name}
                        to={`/is-energy/${el.link}`}
                    />
                ))}
            </Flex>
        </div>
    );
};

export default ModuleBlock;
