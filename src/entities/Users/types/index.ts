export interface IUser {
    IsMaster: boolean;
    Login: string;
    FirstName: string;
    LastName: string;
    Id: number;
    DisplayName: string;
    Patronymic?: string;
    Email?: string
}

export type IUserBody = Omit<IUser, "Id" | "IsMaster"> & { Password: string };

export interface IPositionUsers extends IUser {
    UserSupplyPointPositionMappingId: number;
}

export type PositionUsersMap = {
    [key: number]: IPositionUsers[];
};

type AuthorityRoles =
    | "ADMIN"
    | "OPERATOR"
    | "NONE"
    | "TRADER"
    | "AUX"
    | "VIEWER";
export interface IAuthority {
    UserLogin: string;
    SupplyPointCode: string;
    Role: AuthorityRoles;
    SupplyPointId: number;
    UserId: number;
}

export type createAuthorityArguments = {
    UserLogin: string;
    Role: string[];
    objects: number[];
};
