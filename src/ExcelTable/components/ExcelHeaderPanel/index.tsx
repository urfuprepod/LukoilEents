import { useCallback, useMemo, useState } from "react";
import ExcelCommandPanel from "./ExcelComandPanel";
import ExcelTablePanelModal from "./ExcelTablePanelModal";
import styles from "./styles.module.css";
import { ModalMode } from "./ExcelTablePanelModal/utils/types";
import ExcelPeriodSubtitle from "./ExcelPeriodSubtitle";
import { useAppSelector } from "app/hooks";
import { menuConfig } from "entities/ExcelTable/helpers/constants";
import { StandartTitle } from "entities/ExcelTable/components";

const ExcelHeaderPanel = () => {
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<ModalMode>("Settings");

    const setOpenModal = useCallback(
        (mode: ModalMode) => {
            setMode(mode);
            setOpen(true);
        },
        [setOpen]
    );

    const { currentVariant } = useAppSelector((state) => state.Excel);

    const typeTitle = useMemo(() => {
        return menuConfig.find((el) => el.value === currentVariant)?.name ?? "";
    }, [currentVariant]);

    return (
        <div className={styles["header-main-panel"]}>
            <StandartTitle />

            <ExcelPeriodSubtitle typeTitle={typeTitle} />

            <ExcelCommandPanel callSettings={setOpenModal} />
            <ExcelTablePanelModal
                isOpen={open}
                title={
                    mode === "Settings"
                        ? "Настройки таблицы"
                        : "Сформировать отчет по периоду"
                }
                closeOpen={() => {
                    setOpen(false);
                }}
                onAcceptModal={() => {
                    setOpen(false);
                }}
            ></ExcelTablePanelModal>
        </div>
    );
};

export default ExcelHeaderPanel;
