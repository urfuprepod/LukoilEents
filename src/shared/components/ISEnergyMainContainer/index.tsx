import { useAppDispatch, useAppSelector } from "app/hooks";

import { useEffect } from "react";
import { fetchResources } from "entities/ExcelTable/slice";
import { Outlet, useLocation } from "react-router-dom";

const ISEnergyMainContainer = () => {
    const dispatch = useAppDispatch();
    const { resources } = useAppSelector((state) => state.Excel);
    const location = useLocation()

    useEffect(() => {
        if (!resources.length) {
            dispatch(fetchResources());
        }
    }, [resources]);

    return <Outlet />;
};

export default ISEnergyMainContainer;
