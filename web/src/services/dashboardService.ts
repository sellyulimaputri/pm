import api from "../api/axios";

export const getDashboardSummary = async () => {
    return await api.get("/dashboard/summary");
};