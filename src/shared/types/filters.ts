export interface IFilterFabric {
    name: string;
    type: FilterType;
    placeholder?: string;
}

export interface IFilter extends IFilterFabric {
    options?: DropdownVariants[];
    isMulti?: boolean
}

export type FilterType = 'Date' | 'Dropdown' | 'Input'
type DropdownVariants = {
    key: string;
    value: string;
}

export type HurricaneSelectOption = { label: string; value: any }