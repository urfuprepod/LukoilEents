import { useEffect, useRef, useState } from "react";

export const useObserveRows = (
    containerRef?: React.RefObject<HTMLDivElement>,
    margin?: number
) => {
    const observerRef = useRef<IntersectionObserver | null>(null);
    const [inTrashHold, setInTrashHold] = useState(false);

    useEffect(() => {
        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    setInTrashHold(entry.isIntersecting);
                });
            },
            {
                root: containerRef?.current ?? null,
                rootMargin: `${margin ?? 200}px 0px`,
                threshold: 0,
            }
        );

        return () => {
            observerRef.current?.disconnect();
        };
    }, [containerRef, observerRef]);

    const registerElement = (element: HTMLElement | null, id: number) => {
        if (element && observerRef.current) {
            observerRef.current.observe(element);
        }
    };

    return { registerElement, inTrashHold };
};
