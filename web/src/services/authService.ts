import api from "../api/axios";

export const login = (email: string, password: string) =>
    api.post("/auth/login", {
        email,
        password,
    });

export const profile = () =>
    api.get("/auth/profile");

export const logout = () =>
    api.post("/auth/logout");