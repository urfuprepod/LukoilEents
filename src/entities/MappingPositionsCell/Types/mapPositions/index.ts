export interface ICellMapping {
    Id: number;
    SourceSupplyPointName: string;
    SourceSupplyPointId: number;
    SourceSupplyPointPositionId: number;
    SourceSupplyPointCellId: number;
    TargetSupplyPointName: string;
    TargetSupplyPointId: number;
    TargetSupplyPointPositionId: number;
    TargetSupplyPointCellId: number;
    InstCapacity: number;
    IsDefault?: boolean;
    EnergyAmountUnit: string;
    Description: string;
    ReserveTestAdditionalRatio?: number
}