import { useActions, useAppSelector } from "app/hooks";
import { useEffect } from "react";

export const useFontWidth = () => {
    const { fontSize } = useAppSelector((state) => state.Excel);
    const { setFontWidth } = useActions();

    useEffect(() => {
        const old =
            document.querySelector<HTMLSpanElement>(".font-width-style");

        const span = old ? old : document.createElement("span");
        span.style.cssText = `position: absolute; top: -10000px; left: -10000px; z-index: 0; visibility:hidden; letter-spacing: -0.02px; font-size: ${+fontSize - 1}px`;
        span.textContent = "0";
        span.classList.add("font-width-style");
        document.body.appendChild(span);
        setFontWidth(span.getBoundingClientRect().width);
    }, [fontSize]);
};
