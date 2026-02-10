import { useActions } from "app/hooks";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

export const useActiveBalance = () => {
    const params = useParams();
    const { setActiveBalance, clearAllActivePositions } = useActions();

    useEffect(() => {
        setActiveBalance(params?.id ?? null);
    }, [params]);

    useEffect(() => {
        return () => {
            clearAllActivePositions();
        };
    }, []);
};
