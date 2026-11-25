import LandingPage from "../pages/landing";
import AuthShell from "../pages/auth/auth-shell";
import { LoginPage } from "../pages/auth/login";
import { SignupPage } from "../pages/auth/sign-up";
import LogoutPage from "../pages/auth/logout";
import LoadingShowcasePage from "../pages/loading";

// dashboard pages
import DashboardPage from "../pages/dashboard";
import {HostPage} from "../pages/dashboard/host/host";
import SessionPage from "../pages/dashboard/host/session";
import HistoryPage from "../pages/dashboard/history";
import ProfilePage from "../pages/dashboard/profile";


import GuestRoute from "./guest-route";

import { createBrowserRouter, createRoutesFromElements, Route } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import ProtectedRoute from "./private-route";
import HostedQuizzesPage from "../pages/dashboard/quiz/hosted-quizzes";
import { QuizDetailPage } from "../pages/dashboard/quiz/quiz-detail";


export const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route element={<AppLayout/>}>
            <Route index element={<LandingPage />} />
            <Route path="/loading" element={<LoadingShowcasePage />} />
            <Route path="/logout" element={<LogoutPage />} />

            {/* For not logged in users */}
            <Route element={<GuestRoute />}>
              <Route element={<AuthShell />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
              </Route>
            </Route>


            {/* For logged in users */}
            <Route element={<ProtectedRoute/>}>
              <Route path="/dashboard/home" element={<DashboardPage/>}/>
              <Route path="/dashboard/host" element={<HostPage/>}/>
              <Route path="/dashboard/session/:sessionMode/:joinCode?" element={<SessionPage/>}/>
              <Route path="/dashboard/history" element={<HistoryPage/>}/>
              <Route path="/dashboard/profile" element={<ProfilePage/>}/>

              {/* hosted quiz list */}
              <Route path="/dashboard/hosted-quiz" element={<HostedQuizzesPage/>}/>

              {/* quiz details */}
              <Route path="/dashboard/quiz/:id" element={<QuizDetailPage/>}/>
            </Route>

      </Route>
    </>
  )
);