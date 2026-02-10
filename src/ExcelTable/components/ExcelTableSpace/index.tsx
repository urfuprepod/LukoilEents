import React, { FC, useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";

type Props = {
    containerRef: React.RefObject<HTMLDivElement>;
};

const ExcelTableSpace: FC<Props> = ({ containerRef }) => {
    const scrolled = useRef<number>(0);

    const onScroll = (e: Event) => {
        scrolled.current = document.body.scrollTop;
    };

    const [height, setHeight] = useState<number>(0);
    const [hasVsScroll, setHasVsScroll] = useState<boolean>(false);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const observer = new ResizeObserver((entries) => {
            for (let entry of entries) {
                setHeight(entry.contentRect.height);
                setHasVsScroll(
                    entry.target.scrollHeight > entry.target.clientHeight
                );
            }
        });

        observer.observe(el);
        return () => observer.disconnect();
    }, [containerRef]);

    useEffect(() => {
        document.body.addEventListener("scrollend", onScroll);
        return () => document.body.removeEventListener("scrollend", onScroll);
    }, []);

    if (!containerRef.current) return null;
    return (
        <div
            className={styles.container}
            style={{
                top:
                    containerRef.current?.getBoundingClientRect().top +
                    scrolled.current,
                height,
                display: hasVsScroll ? "block" : "none",
            }}
        />
    );
};

export default ExcelTableSpace;
