export type OperationType = 'UP' | 'DOWN' | 'TRANSITION' | 'DRILL' | 'RESERVE_TEST'

export interface IEventType {
    Id: number;
    LocalName: string;
    DraftSupplyPointEventOperationType: OperationType
}

export type EventPeriodType = 'transition' | 'reverse' | 'default'