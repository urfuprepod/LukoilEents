import { RestInstanse } from "app/axiosInstance";
import { IMappingCellPosition } from "entities/MappingPositionsCell/Types/positions";
import { getAuth } from "helpers/getAuth";
import { IEventObject } from "services/pointEvents/pointEventsSlice";

export async function getObjects() {
    try {
        const response = await RestInstanse.get<IEventObject[]>(
            `/user-supply-point-position-mapping`,
            { ...getAuth() }
        );
        const filtered = [
            ...new Map(
                response.data.map((item) => [item.SupplyPointName, item])
            ).values(),
        ];
        return filtered;
    } catch (err) {
        return [];
    }
}

export const getPositions = async () => {
    try {
        const response = await RestInstanse.get<IMappingCellPosition[]>(
            "/user-supply-point-position-mapping",
            getAuth()
        );

        const { data } = response;
        const result = data.reduce<IMappingCellPosition[]>(
            (acc: IMappingCellPosition[], cur: IMappingCellPosition) => {
                if (
                    acc.some(
                        (item) =>
                            item.SupplyPointMappingId ===
                            cur.SupplyPointMappingId
                    )
                ) {
                    return acc;
                }
                return [...acc, cur];
            },
            []
        );
        // const ids = window.localStorage.getItem("TargetSupplyPointPositionId");
        // if (ids) {
        //     const targetIds = ids.split(" ").map(Number);
        //     result.sort((a, b) => {
        //         return (
        //             targetIds.indexOf(b.SupplyPointMappingId) -
        //             targetIds.indexOf(a.SupplyPointMappingId)
        //         );
        //     });
        //     if (targetIds.length > 5) {
        //         window.localStorage.setItem(
        //             "TargetSupplyPointPositionId",
        //             [...new Set(targetIds)].slice(-5).join(" ")
        //         );
        //     }
        // }
        return result.reverse();
    } catch (error) {
        console.error(error);
    }
};
