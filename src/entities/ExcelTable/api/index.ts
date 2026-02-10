import { getAuth } from "helpers/getAuth";
import {
    ICellRequest,
    ResponseTable,
    TableTabItem,
    TabsParams,
} from "../types";

import { ApiModule } from "shared/ApiModule";
import { urlApi } from "app/axiosInstance";
import { IBalanceResponse } from "entities/ISBalance/types";
import { getCurrentDateInString } from "shared/helpers";

export interface ExcelParams {
    TypeId: number | null;
    variant: TabsParams;
}

export const getRealTable = async (
    params?: ExcelParams
): Promise<ResponseTable | null> => {
    if (params?.TypeId === null) return null;
    const guides = await getGuideTables(params?.TypeId ?? -1);
    return guides || null;
};

const getGuideTables = async (
    reportTableId: number
): Promise<ResponseTable | null> => {
    const data = await ApiModule.get<ResponseTable>("/ReportTable", {
        reportTableId,
    });
    return (data && { ...data, Id: reportTableId }) || null;
};

export const updateEditableCells = async (
    promises: Record<string, Record<string, string>>,
    url: string,
    templateName: string
): Promise<boolean | number> => {
    const data: ICellRequest[] = [];
    Object.entries(promises).forEach((pr) => {
        Object.entries(pr[1]).forEach((cell) => {
            data.push({
                [templateName]: parseInt(pr[0]),
                CellId: parseInt(cell[0]),
                Value: cell[1],
            });
        });
    });
    try {
        const result = await ApiModule.put<
            number | undefined | boolean,
            ICellRequest[]
        >(url, data);
        return result ?? false;
    } catch (e) {
        return false;
    }
};

export const deleteRate = (id: number) => {
    ApiModule.delete(`/RateTemplate?rateTemplateId=${id}`);
};

export const exportReportRate = async (
    id: number,
    isHiddenValuesShowed: boolean,
    period: string,
    balance: string,
    type: string
) => {
    const config = getAuth();
    await fetch(
        `${urlApi}/rest/ReportTable/export/excel?reportTableId=${id}&withHidden=${isHiddenValuesShowed}`,
        {
            method: "GET",
            ...config,
        }
    )
        .then((res) => res.blob())
        .then((blob) => {
            if (blob) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download =
                    `${balance}_${type}_${period}_выгружено_${getCurrentDateInString(
                        "-",
                        true
                    )}`.replaceAll(".", "");
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }
        });
};

export const setActiveTable = async (args: {
    needCreatingBefore: boolean;
    reportTemplateId: number;
    tableType: string;
    tableId?: number;
}) => {
    const { needCreatingBefore, reportTemplateId, tableType, tableId } = args;
    let report = undefined;
    if (needCreatingBefore) {
        report = await ApiModule.post<
            IBalanceResponse,
            {
                ReportTemplateTableType: string;
                ReportTemplateId: number;
            }
        >("/ReportTemplate/simpleReport/templateTableData", {
            ReportTemplateId: reportTemplateId,
            ReportTemplateTableType: tableType,
        });
    }
    await ApiModule.put("/ReportTemplate/ReportTemplateTable/active", null, {
        reportTemplateTableId:
            tableId ??
            report?.ReportTemplateTableDtos?.find(
                (el) => el.ReportTemplateTableType === tableType
            )?.Id ??
            22,
    });
};
