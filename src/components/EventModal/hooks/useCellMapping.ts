import { getCellMappings } from "entities/MappingPositionsCell/api/mapTable";
import { ICellMapping } from "entities/MappingPositionsCell/Types/mapPositions";
import { useEffect, useState } from "react";

type MappingValue = ICellMapping | null;
export const useCellMapping = (currentPositions: number[]) => {
    useEffect(() => {
        const genereateMappings = async () => {
            if (currentPositions.includes(-1)) return;
            const promises = currentPositions.map((el) =>
                getCellMappings({
                    targetSupplyPointPositionId: el,
                })
            );
            const result: ICellMapping[][] = await Promise.all(promises).then(
                (res) => res
            );
            const newCellIds = result.map((list) => {
                if (list.length === 1) return list[0];
                return list.find((l) => l.IsDefault) ?? null;
            });
            setValues(newCellIds);
            setActualCellMappings(result);
        };
        genereateMappings();
    }, [currentPositions]);

    const [actualCellMappings, setActualCellMappings] = useState<
        ICellMapping[][]
    >([[], []]);

    const [values, setValues] = useState<MappingValue[]>([null, null]);

    // const updateCellMappings = (idx: number, val: MappingValue) => {
    //     setValues(prev => prev.map((el, id) => id === idx ? val : el));
    // };

    const updateCellMappings = (val: number, idx: number) => {
        setValues((prev) =>
            prev.map((el, id) => {
                if (idx !== id) return el;
                return (
                    actualCellMappings[idx].find((item) => item.Id === val) ??
                    null
                );
            })
        );
    };

    return {
        cellMappings: values,
        updateCellMappings,
        list: actualCellMappings,
    };
};
