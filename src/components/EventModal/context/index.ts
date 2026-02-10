import { EventPeriodType } from "entities/Types/types";
import React, { createContext, useContext } from "react";
import { IEventObject, IEventPosition } from "services/pointEvents/pointEventsSlice";

interface IPeriodContext {
    periodsCount: number;
    removePeriod: (id: number) => void;
    mainEventType: EventPeriodType;
    currentObject: IEventObject | null;
    currentPosition: IEventPosition[];
    updatePosition: (data: IEventPosition[]) => void
}

export const PeriodContext = createContext<IPeriodContext | undefined>(undefined);

export const usePeriodContext = () => {
    const context = useContext(PeriodContext);
    if (!context) throw new Error("context error");
    return context;
};

