export interface ITablePosition {
  Id: number;
  SpId: number;
  Position: string;
  SupplyPointName: string;
  Facility: string;
}

export type TableUsersPosition = ITablePosition & { users: number[] };

export interface ISpItem {
  Id: number;
  Name: string;
  Code: string;
  City: string;
  TimeZone: number;
  ParentId: number;
  SupplierId: number;
  OremDataMethod: string;
  UserRole: string;
  ConsumptionOverwrite: boolean;
  ExportProposalOnSending: boolean;
  PlanningStep: number;
}
