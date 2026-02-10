import { RouteModule } from ".";

export interface IRoute {
    path: string;
    Component: JSX.Element;
    name: string;
    permission?: string;
    children?: IRoute[];
    MotherComponent?: JSX.Element;
    module?: RouteModule;
}
