import { useEffect, useState } from "react";

export const useTableSize = (
    ref: React.RefObject<HTMLTableElement>,
    ...dependecies: any[]
) => {
    const [tableWidth, setTableWidth] = useState(0);

    const handleResize = (entries: ResizeObserverEntry[]) => {
        const newWidths = Array.from(
            ref.current?.querySelectorAll("th.main") || []
        ).map((th) => th.clientWidth);

        setTableWidth(
            newWidths.reduce((acc, cur) => {
                return acc + cur;
            }, 0) + 19
        );
    };

    useEffect(() => {
        if (!ref.current) return;

        const observer = new ResizeObserver(handleResize);
        observer.observe(ref.current);

        return () => observer.disconnect();
    }, [...dependecies]);

    return {
        tableWidth
    }
};
