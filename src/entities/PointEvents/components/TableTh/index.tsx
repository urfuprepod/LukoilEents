import { FC, PropsWithChildren } from "react";
import styles from "./styles.module.css";

const TableTh: FC<PropsWithChildren<{}>> = ({ children }) => {
    return <th className={styles["event-table__th"]}>{children}</th>;
};

export default TableTh;
