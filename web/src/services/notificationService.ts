import api from "../api/axios";

export const getNotifications=()=>
api.get("/notifications");

export const readNotification=(id:number)=>
api.patch(`/notifications/${id}`);