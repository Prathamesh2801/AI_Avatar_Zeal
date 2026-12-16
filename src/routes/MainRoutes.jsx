import { createHashRouter, Navigate, RouterProvider } from "react-router-dom";

// Only the start screen is eager so the first paint has nothing to wait on;
// the rest load as the guest walks the flow.
import StartPage from "../pages/StartPage";

// Route-level `lazy` (not React.lazy + Suspense): React Router fetches the
// page's code *before* it switches screens, so the page transition animates
// from the old screen straight to the finished new one — never via a blank
// loading frame.
const page = (load) => () => load().then((m) => ({ Component: m.default }));

// Module scope, not inside a component: created once. Hash routing so the
// build runs from any folder (or file server) with no rewrite rules.
const router = createHashRouter([
  { path: "/", element: <StartPage /> },
  { path: "/gender", lazy: page(() => import("../pages/GenderPage")) },
  { path: "/template", lazy: page(() => import("../pages/TemplatePage")) },
  { path: "/camera", lazy: page(() => import("../pages/CameraPage")) },
  { path: "/result", lazy: page(() => import("../pages/ResultPage")) },
  // The big screen: open <url>#/tv on the TV and leave it running.
  { path: "/tv", lazy: page(() => import("../pages/TvPage")) },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function MainRoutes() {
  return <RouterProvider router={router} />;
}
