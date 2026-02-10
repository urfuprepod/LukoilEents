import { useState } from "react";
import { FilterType } from "../types/filters";

interface IFilterFabric {
    name: string;
    type: FilterType;
}

type Props = {
    filters: { [key: string]: string | null };
};

export const withFilters = <P extends object>(
    Component: React.ComponentType<
        P & { filters: { [key: string]: string | null } }
    >,
    filters: IFilterFabric[]
) => {
    return (props: P) => {

        function updateFilters(key: string, value: string | null) {
            setFilterValue((prev) => ({...prev, [key]: value }));
        }

        const [filterValue, setFilterValue] = useState(() =>
            filters.reduce((acc, cur) => {
                return { ...acc, [cur.name]: "" };
            }, {})
        );

        return (
            <>
                <Component filters={filterValue} {...(props as P)} />
            </>
        );
    };
};
