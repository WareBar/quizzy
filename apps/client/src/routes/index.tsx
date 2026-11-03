import LandingPage from "../pages/landing";
import AuthShell from "../pages/auth/auth-shell";
import { LoginPage } from "../pages/auth/login";
import { SignupPage } from "../pages/auth/sign-up";
import DashboardPage from "../pages/dashboard";
import LoadingShowcasePage from "../pages/loading";

import GuestRoute from "./guest-route";

import { createBrowserRouter, createRoutesFromElements, Route } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import ProtectedRoute from "./private-route";


export const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route element={<AppLayout/>}>
            <Route index element={<LandingPage />} />
            <Route path="/loading" element={<LoadingShowcasePage />} />

            {/* For not logged in users */}
            <Route element={<GuestRoute />}>
              <Route element={<AuthShell />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
              </Route>
            </Route>


            {/* For logged in users */}
            <Route element={<ProtectedRoute/>}>
              <Route path="/dashboard" element={<DashboardPage/>}/>
            </Route>


      </Route>
    </>
  )
);