import React, { createContext, useContext } from "react";
import { IEventType } from "entities/Types/types";
import { IEventObject, IEventPosition } from "services/pointEvents/pointEventsSlice";


interface IPointEventsContext {
    availableTypes: IEventType[]
    onAcceptEvent: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, id: number) => void
    currentObject: IEventObject | null | undefined

}

export const PointEventsContext = createContext<
  IPointEventsContext | undefined
>(undefined);

export const usePointEventsContext = () => {
  const context = useContext(PointEventsContext);
  if (!context) throw new Error("context error");
  return context;
};
