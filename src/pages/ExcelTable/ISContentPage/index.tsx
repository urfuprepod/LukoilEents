import React, { FunctionComponent } from "react";
import { useLocation } from "react-router-dom";
import BalancePage from "../BalancePage";
import GuidePage from "../GuidePage";
import RenovationPage from "../RenovationPage";

const pageDictionary: Record<string, FunctionComponent> = {
    balance: BalancePage,
    renovation: RenovationPage,
    view: GuidePage
};

const ISContentPage = () => {
    const location = useLocation();

    const name = location.pathname.split("/").at(-2);

    return (
        <>
        <p>воат</p>
            {/* {React.createElement(
                pageDictionary[name as keyof typeof pageDictionary] ??
                    BalancePage
            )} */}
        </>
    );
};

export default ISContentPage;
