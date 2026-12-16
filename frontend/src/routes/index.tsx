import { createBrowserRouter } from "react-router-dom";
import PresenceLayout from "./PresenceLayout";
import HomePage from "@/pages/Home";
import LandingPage from "@/pages/Landing";
import SignupPage from "@/pages/Signup";
import RoomPage from "@/pages/Room";
import GoogleOAuthRedirectPage from "@/pages/OAuthRedirect";
import TodoPage from "@/pages/Todo";
import { PATHS } from "@/routes/path";

export const router = createBrowserRouter([
  {
    element: <PresenceLayout />,
    children: [
      { path: PATHS.HOME, element: <HomePage /> },
      { path: PATHS.ROOM, element: <RoomPage /> },
      { path: PATHS.TODO, element: <TodoPage /> },
    ],
  },
  {
    path: PATHS.LANDING,
    element: <LandingPage />,
  },
  {
    path: PATHS.SIGNUP,
    element: <SignupPage />,
  },
  {
    path: PATHS.GOOGLE_OAUTH_REDIRECT,
    element: <GoogleOAuthRedirectPage />,
  },
]);
