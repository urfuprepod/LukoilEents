import { createContext, useContext } from "react";
import { TableTabItem } from "../types";

interface IWithExcelTableContext {
    updateTabs: React.Dispatch<React.SetStateAction<TableTabItem[]>>
}

export const WithExcelTableContext = createContext<IWithExcelTableContext | undefined>(
    undefined
);

export const useWithExcelTableContext = () => {
    const context = useContext(WithExcelTableContext);
    if (!context) throw new Error("context error");
    return context;
};
