import { months } from "shared/constants/common";
import {
    ICreatingFormResponse,
    resourceDictionary,
    ResourceMode,
} from "entities/ISGuide/types";
import { TabsParams } from "../types";
import { ReactNode } from "react";
import { getDateInterval, parseDateFromBackToFront } from "shared/helpers";
import { BalanceReport } from "entities/ISBalance/types";
import { Trash } from "lucide-react";
import { rtkHooks } from "app/store";
import { UseQuery } from "@reduxjs/toolkit/dist/query/react/buildHooks";
import {
    BaseQueryFn,
    FetchArgs,
    FetchBaseQueryError,
    FetchBaseQueryMeta,
    QueryDefinition,
} from "@reduxjs/toolkit/query";
import { deleteArchiveGuide } from "entities/ISGuide/api";
import { deleteArchiveBalanceReport } from "entities/ISBalance/api";

export const radioMonthDictionary = months.map((el) => ({
    key: el.name.full,
    value: String(el.value),
}));

export const reportSubFilters = [
    {
        name: "Month",
        itemsInLine: 4,
        items: radioMonthDictionary,
    },
    {
        name: "Year",
        itemsInLine: 4,
        items: [
            { key: "2020", value: "2020" },
            { key: "2021", value: "2021" },
            { key: "2022", value: "2022" },
            { key: "2023", value: "2023" },
            { key: "2024", value: "2024" },
        ],
    },
];

export const getReportItems = (filter?: { [key: string]: string }) => {
    const triggerFilterValue = filter?.settings ?? "";
    const subFilter = reportSubFilters.find(
        ({ name }) => name.toLowerCase() === triggerFilterValue?.toLowerCase()
    );
    return [
        {
            name: "settings",
            items: [
                {
                    key: "Месяц",
                    value: "Month",
                },
                {
                    key: "Год",
                    value: "Year",
                },
            ],
        },
        subFilter ?? reportSubFilters[0],
    ];
};

const columns = (resources: ICreatingFormResponse[]) => {
    return (
        isMaster: boolean,
        deleteFunction?: (id: number) => Promise<void>
    ) => [
        {
            title: "Наименование",
            dataIndex: "name",
            render(_: any, record: { StartDate: string; EndDate: string }) {
                return (
                    <span>
                        Отчет за{" "}
                        {Array.from(
                            new Set(
                                [record.StartDate, record.EndDate].map(
                                    (el) => el.split("-")[0]
                                )
                            )
                        ).join("-")}
                    </span>
                );
            },
        },
        {
            title: "Ресурс",
            dataIndex: "EnergySourceId",
            render(_: any, record: { EnergySourceId: number }) {
                const actualResource = resources.find(
                    (r) => r.EnergySourceId == record.EnergySourceId
                );
                return (
                    <span>
                        {actualResource?.EnergySourceName ?? "Неизвестно"}
                    </span>
                );
            },
        },
        {
            title: "Статус",
            dataIndex: "Mode",
            render(_: any, record: { Mode: ResourceMode }) {
                return <span>{resourceDictionary[record.Mode].full}</span>;
            },
        },

        {
            title: "Действия",
            dataIndex: "actions",
            render(_: any, record: { Id: number }) {
                return (
                    <button onClick={() => deleteFunction?.(record.Id)}>
                        <Trash width={20} height={20} color="#e22739" />
                    </button>
                );
            },
        },
    ];
};

const reportColumns = (resources: ICreatingFormResponse[]) => {
    return (
        isMaster: boolean,
        deleteFunction?: (id: number) => Promise<void>
    ) => [
        {
            title: "Дата",
            dataIndex: "StartDate",
            render(_: any, record: BalanceReport) {
                return (
                    <span>
                        {getDateInterval([record.StartDate, record.EndDate])}
                    </span>
                );
            },
        },
        {
            title: "Наименование",
            dataIndex: "Name",
            width: "40%",
            render(_: any, record: BalanceReport) {
                return (
                    <span>
                        {record.Name ??
                            `${
                                resources.find(
                                    (el) =>
                                        el.EnergySourceId ===
                                        record.EnergySourceId
                                )?.EnergySourceName
                            } отчет`}
                    </span>
                );
            },
        },
        {
            title: "Статус",
            dataIndex: "status",
        },
        {
            title: "Создано",
            dataIndex: "CreatedDate",
            render(_: any, record: { CreatedDate?: string | null }) {
                return (
                    <span>
                        {record.CreatedDate
                            ? parseDateFromBackToFront(
                                  record.CreatedDate,
                                  true,
                                  " "
                              )
                            : "Неизвестно"}
                    </span>
                );
            },
        },
        {
            title: "Действия",
            dataIndex: "actions",
            render(_: any, record: { Id: number }) {
                return (
                    <button onClick={() => deleteFunction?.(record.Id)}>
                        <Trash width={20} height={20} color="#e22739" />
                    </button>
                );
            },
        },
    ];
};

export const getColumnsApiDictionary: (
    resources: ICreatingFormResponse[]
) => Record<
    TabsParams,
    {
        columns: (
            isMaster: boolean,
            deleteFunction?: (id: number) => Promise<void>
        ) => {
            title: string;
            dataIndex: string;
            render?: (...params: any) => ReactNode;
        }[];
        api: UseQuery<
            QueryDefinition<
                any,
                BaseQueryFn<
                    string | FetchArgs,
                    unknown,
                    FetchBaseQueryError,
                    {},
                    FetchBaseQueryMeta
                >,
                string,
                any[],
                string
            >
        >;
        deleteFunction?: (id: number) => Promise<void>;
    }
> = (resources) => ({
    balance: {
        columns: reportColumns(resources),
        api: rtkHooks.useGetReportBalanceListQuery,
        deleteFunction: deleteArchiveBalanceReport,
    },
    guide: {
        columns: columns(resources),
        api: rtkHooks.useGetArchiveTemplateListQuery,
        deleteFunction: deleteArchiveGuide,
    },
});
