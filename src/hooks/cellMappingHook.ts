import { useAppDispatch, useAppSelector } from "../app/hooks"
import { RootState } from "@/app/store"
import { useEffect } from "react"
import { fetchSupplyPointCell, selectSupplyPointCellAll, selectSupplyPointCellAllStatus } from "services/tableMappings/cellMappingSlice"

export const useGetSupplyPointCellAll = () => {
	const dispatch = useAppDispatch()

	const status = useAppSelector((state: RootState) =>
        selectSupplyPointCellAllStatus(state)
	)
	const supplyPointCellAll = useAppSelector((state: RootState) =>
        selectSupplyPointCellAll(state)
	)


	useEffect(() => {
		if (status === undefined) {
			dispatch(fetchSupplyPointCell({}))
		}
	}, [status])

	return {
        supplyPointCellAll
	}
}