import { urlApi } from "app/axiosInstance";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getAuth } from "helpers/getAuth";
import { BalanceReport } from "../types";

const auth = getAuth();

function updateBalance(params: Record<string, string>) {
    const filter: Record<string, string> = params?.EnergySourceId ? {
        energySource: params?.EnergySourceId ,
    }: {};
    ["month", "year"].forEach((el) => {
        if (params?.[el]) {
            filter[el] = params[el];
        }
    });
    if (params.Axis) {
        filter.axis = params.Axis;
    }
    filter.isCurrentResourceAndAxis = params.isCurrentResourceAndAxis;
    return filter;
}

export const balanceApi = createApi({
    reducerPath: "balance",
    baseQuery: fetchBaseQuery({
        baseUrl: urlApi + "/rest/ReportTemplate",
        prepareHeaders: (headers) => {
            if (auth?.headers?.Authorization) {
                headers.set(
                    "Authorization",
                    `Basic ` + auth.headers.Authorization
                );
            }
            return headers;
        },
    }),

    tagTypes: ["Balance"],
    endpoints: (builder) => ({
        getReportBalanceList: builder.query<BalanceReport[], any>({
            query: (params: Record<string, string>) => ({
                url: "filter",
                params: updateBalance(params),
            }),
            transformResponse: (response: BalanceReport[]) => {
                return response.sort((a, b) => {
                    if (!a.CreatedDate && !b.CreatedDate) return 0;
                    if (!a.CreatedDate) return 1;
                    if (!b.CreatedDate) return -1;
                    const firstDate = new Date(a.CreatedDate);
                    const secondDate = new Date(b.CreatedDate);
                    return secondDate.getTime() - firstDate.getTime();
                });
            },
        }),
    }),
});
