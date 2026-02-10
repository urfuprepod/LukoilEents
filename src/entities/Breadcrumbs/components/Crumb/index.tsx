import { FC } from "react";
import { ICrumb } from "../../types";
import { Link } from "react-router-dom";
import styles from "./styles.module.css";
import classNames from "classnames";
import { ChevronRight } from "lucide-react";

type Props = {
    crumb: ICrumb;
    noChevron?: boolean;
    style?: React.CSSProperties;
};

const Crumb: FC<Props> = ({ crumb, noChevron, style }) => {
    const { label, isActive, url } = crumb;

    if (isActive)
        return (
            <div style={style} className={classNames(styles.link, styles.active)}>
                {label}
            </div>
        );
    return (
        <Link
            style={style}
            to={url}
            className={classNames(styles.link, "animated")}
        >
            {label} 
            {!noChevron && <ChevronRight color="#BDBDBD" fontSize={18} />}
        </Link>
    );
};

export default Crumb;
