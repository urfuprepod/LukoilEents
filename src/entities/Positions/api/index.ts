import { RestInstanse } from "../../../app/axiosInstance";
import { getAuth } from "helpers/getAuth";
import { ITablePosition, TableUsersPosition } from "../types";

const BASE_URL = "/event-sp-mapping";

export const getTablePositions = async () => {
    try {
        const response = await RestInstanse.get<ITablePosition[]>(
            BASE_URL,
            getAuth()
        );
        return response.data;
    } catch (error) {
        console.error(error);
    }
};

export const unmapUserPosition = async (userMapId: number) => {
    try {
        await RestInstanse.delete("/user-supply-point-position-mapping", {
            ...getAuth(),
            params: { id: userMapId },
        });
    } catch (error) {}
};

export const deleteTablePosition = async (
    data: TableUsersPosition,
    mappIds: number[]
) => {
    try {
        const unmappedUsers = mappIds.map((el) => unmapUserPosition(el));
        await Promise.all(unmappedUsers);
        await RestInstanse.delete(BASE_URL, {
            ...getAuth(),
            params: { id: data.Id },
        });
    } catch (error) {
        console.error(error);
    }
};

export const mapUserPosition = async (userId: number, pointId: number) => {
    try {
        const response = await RestInstanse.post(
            "/user-supply-point-position-mapping",
            { UserId: userId, SupplyPointMappingId: pointId },
            getAuth()
        );
    } catch (error) {
        console.error(error);
    }
};

export const createTablePosition = async (
    data: TableUsersPosition
): Promise<number> => {
    try {
        const { users, ...rest } = data;
        const response = await RestInstanse.post<ITablePosition>(
            BASE_URL,
            rest,
            getAuth()
        );
        if (response.status === 200) {
            const data = response.data;
            await Promise.all(
                users.map((user) => mapUserPosition(user, data.Id))
            );
            return data.Id;
        }
        return -1;
    } catch (err) {
        console.error(err);
        return -1;
    }
};

export const editTablePosition = async (
    data: TableUsersPosition,
    currentMapped: { id: number; mappedId: number }[]
) => {
    const { users, ...rest } = data;
    const mapedUsers = users.reduce((acc: Promise<void>[], user) => {
        if (currentMapped.some((el) => el.id === user)) return acc;
        return [...acc, mapUserPosition(user, data.Id)];
    }, []);
    const unmapedUsers = currentMapped.reduce((acc: Promise<void>[], user) => {
        if (users.includes(user.id)) return acc;
        return [...acc, unmapUserPosition(user.mappedId)];
    }, []);
    try {
        await Promise.all(unmapedUsers.concat(mapedUsers));
        await RestInstanse.put(BASE_URL, rest, getAuth());
    } catch (err) {
        console.error(err);
    }
};
