import { MenuOutlined } from "@ant-design/icons";
import { Popover } from "antd";
import styles from "./styles.module.css";
import classNames from "classnames";
import RedButton from "shared/components/RedButton";
import { useAppSelector } from "app/hooks";
import { menuConfig } from "entities/ExcelTable/helpers/constants";

const Menu = () => {
    const { currentVariant } = useAppSelector((state) => state.Excel);

    return (
        <ul className={styles["popover-list"]}>
            {menuConfig.map((el) => (
                <li className={styles["popover-li"]} key={el.value}>
                    <RedButton
                        className={classNames(styles["popover-point"], {
                            [styles.active]: currentVariant === el.value,
                        })}
                    >
                        {el.name}
                    </RedButton>
                </li>
            ))}
        </ul>
    );
};

const ExcelPopover = () => {
    return (
        <Popover content={Menu} trigger="click" style={{ padding: 0 }}>
            <MenuOutlined />
        </Popover>
    );
};

export default ExcelPopover;
