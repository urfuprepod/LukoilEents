import { FC } from "react";
import Accordion from "../../Accordion";
import FiltersGrid from "../FiltersGrid";
import { IFilter } from "shared/types/filters";
import classNames from "classnames";

type Props = {
    title: string;
    filters: IFilter[];
    itemsInRow?: number;
    className?: string;
    value: {
        [key: string]: string | null | string[];
    };
    onChangeFilters: (key: string, value: string | null) => void;
    isDisabled?: boolean;
};

const Filters: FC<Props> = (props) => {
    const { title, className, isDisabled, ...restProps } = props;

    return (
        <Accordion
            title={title}
            isDisabled={isDisabled}
            className={classNames(className)}
        >
            <FiltersGrid {...restProps} />
        </Accordion>
    );
};

export default Filters;
