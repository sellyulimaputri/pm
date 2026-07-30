import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Clients from "../pages/Clients";
import Projects from "../pages/Projects";


export default function AppRoutes() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Login />}
                />


                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />


                <Route
                    path="/clients"
                    element={<Clients />}
                />
                <Route
                    path="/projects"
                    element={<Projects />}
                />
            </Routes>

        </BrowserRouter>

    )

}