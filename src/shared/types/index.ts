import { IRoute } from "./routes";

export type RouteModule = "events" | "is_energy";

export const ISEnergyRoutes: Pick<IRoute, "path" | "name">[] = [
    {
        path: "/is-energy",
        name: "ИС-Энергия",
    },
    {
        path: "/is-energy/balance",
        name: "Энергобаланс",
    },
    { path: "/is-energy/guides", name: "Справочники" },
    { path: "/is-energy/balance/heat", name: "Тепло" },
    { path: "/is-energy/balance/electric", name: "Электроэнергия" },
    { path: "/is-energy/balance/fuel", name: "Топливо" },
    { path: "/is-energy/balance/compressed", name: "Сжатый воздух" },
    { path: "/is-energy/guides/templates", name: "Шаблоны" },
    { path: "/is-energy/guides/view", name: "Нормы" },
    { path: "/is-energy/guides/renovation", name: "Ремонт" },
];

export type RealRoute = {
    actualRoutes: IRoute[];
    defaultPath: string;
};

export type CellDirection = 'top' | 'bottom' | 'left' | 'right';

export type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onAccept?: () => void;
    width?: number;
    centered?: boolean;
    needFooter?: boolean;
    title?: string;
    acceptText?: string;
};