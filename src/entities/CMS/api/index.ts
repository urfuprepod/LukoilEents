import { getAuth } from "helpers/getAuth";
import { RestInstanse } from "../../../app/axiosInstance";
import { IRecomendation } from "../types";

export async function loadPrices(period: string, id: number): Promise<void> {
    try {
        await RestInstanse.get(`/supplier_prices/load_prices`, {
            ...getAuth(),
            params: { supplierId: id, period },
        });
    } catch (err) {
        console.error(err);
    }
}

export async function recalulate(value: IRecomendation) {
    const { object, valueDate, daysCount } = value;
    let actualMonth = String(
        valueDate.month() === 11 ? 1 : valueDate.month() + 1
    );
    if (actualMonth.length === 1) actualMonth = `0${actualMonth}`;

    const parameters = {
        spId: object.Id,
        beginDate: `${valueDate.year()}-${actualMonth}-${valueDate.date()}`,
        exportLength: daysCount,
    };

    try {
        await RestInstanse.post(`/recalculate-forecast`, null, {
            ...getAuth(),
            params: parameters,
        });
    } catch (err) {
        console.error(err);
    }
}
