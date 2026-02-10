import { ApiModule } from "shared/ApiModule";

export const deleteArchiveBalanceReport = async (id: number) => {
    await ApiModule.delete(`/ReportTemplate`, { reportTemplateId: id });
};
