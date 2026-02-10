import { useActions, useAppSelector } from "app/hooks";
import { updateEditableCells } from "entities/ExcelTable/api";
import { EDIT_NAMES, EDIT_URLS } from "entities/ExcelTable/constants";
import { TableTabItem } from "entities/ExcelTable/types";
import { useIndexedContext } from "processes/indexedDBContext";
import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { callError, callSuccess } from "shared/helpers";
import { IndexedTablesInfo } from "shared/types/is-energy";

export const useUpdateEditablePromises = (
    updateTabs: React.Dispatch<React.SetStateAction<TableTabItem[]>>
) => {
    const location = useLocation();
    const { promises, activeIndex } = useAppSelector((state) => state.Excel);

    const config = useMemo(() => {
        const isGuides = location.pathname.includes("guides");
        return {
            url: isGuides ? EDIT_URLS.guides : EDIT_URLS.balance,
            templateName: isGuides ? EDIT_NAMES.guides : EDIT_NAMES.balance,
        };
    }, [location.pathname]);

    const { addIndexedTable, deleteIndexedTable, indexedTables } =
        useIndexedContext();

    const activeTable = useMemo<null | IndexedTablesInfo>(() => {
        if (!activeIndex) return null;
        return (
            indexedTables.find((el) => el.tableId === activeIndex.table) ?? null
        );
    }, [activeIndex, indexedTables]);

    async function updatePriomises() {
        triggerLoader(true);
        const isOk = await updateEditableCells(
            promises,
            config.url,
            config.templateName
        );
        if (isOk) {
            callSuccess("Успешно!");
            if (typeof isOk === "number") {
                updateTabs((prev) =>
                    prev.map((el) =>
                        el.Id === activeIndex?.rate
                            ? {
                                  ...el,
                                  GeneralReportTableId: isOk,
                                  ReportTemplateTableDtos:
                                      el.ReportTemplateTableDtos
                                          ? el.ReportTemplateTableDtos.map(
                                                (dto) =>
                                                    dto.IsActive
                                                        ? {
                                                              ...dto,
                                                              ReportTableId:
                                                                  isOk,
                                                          }
                                                        : dto
                                            )
                                          : el.ReportTemplateTableDtos,
                              }
                            : el
                    )
                );
                if (activeTable) {
                    const clone = structuredClone(activeTable);
                    delete clone["id"];
                    addIndexedTable({ ...clone, tableId: isOk });
                    deleteIndexedTable(activeTable.tableId);
                }
                changeActiveIndexTemplateId(isOk);
            }
        }
        clearEditings();

        triggerLoader(false);
    }

    useEffect(() => {
        if (Object.keys(promises).length) {
            updatePriomises();
        }
    }, [promises]);

    const { clearEditings, changeActiveIndexTemplateId, triggerLoader } =
        useActions();
};
