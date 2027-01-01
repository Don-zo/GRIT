import { createBrowserRouter } from "react-router-dom";
import PresenceLayout from "./PresenceLayout";
import HomePage from "@/pages/Home";
import LandingPage from "@/pages/Landing";
import SignupPage from "@/pages/Signup";
import GoogleOAuthRedirectPage from "@/pages/OAuthRedirect";
import TodoPage from "@/pages/Todo";
import NotFoundPage from "@/pages/NotFound";
import { PATHS } from "@/routes/path";

export const router = createBrowserRouter([
  {
    element: <PresenceLayout />,
    children: [
      { path: PATHS.HOME, element: <HomePage /> },
      // 캠 연결은 홈과 방을 오갈 때도 유지되도록 PresenceLayout에서 렌더링한다.
      { path: PATHS.ROOM, element: <></> },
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
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
