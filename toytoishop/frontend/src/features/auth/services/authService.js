import api from "../../../api/api";

export const register = (user) => {
    const response = api.post("/auth/register", user);

    return response;
}

export const login = (credentials) => {
    const response = api.post("/auth/login", credentials);

    return response;
};