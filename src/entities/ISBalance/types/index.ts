import { ITemplateTableDto } from "entities/ExcelTable/types";

export interface IBalanceResponse {
    EndDate: string;
    EnergySourceId: number;
    GeneralReportTableId: number;
    StartDate: string;
    Id: number;
    Name?: string;
    key: IBalanceResponse["Id"];
    ReportTemplateTableDtos?: ITemplateTableDto[];
    CreatedDate?: string | null;
}

export type BalanceReport = IBalanceResponse & { ReportTableId: number };
