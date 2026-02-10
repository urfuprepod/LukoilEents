import { PeriodFilter } from "entities/ExcelTable/types";


export interface IConfig {
    title: string;
    options: {name: string, value: string | number}[]
    name: keyof PeriodFilter;
}