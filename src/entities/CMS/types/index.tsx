import { ISpItem } from "entities/Positions/types";
import { ToNull } from "shared/helpers";
import dayjs from "dayjs";

export interface IRecomendation {
    object: ISpItem;
    valueDate: dayjs.Dayjs;
    daysCount: number;
}

export type Recomedation = ToNull<IRecomendation>;

export function isIRecomendation(value: Recomedation): value is IRecomendation {
    return Object.values(value).every(el => !!el)
}