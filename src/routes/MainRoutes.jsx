import { lazy, Suspense } from "react";
import { createHashRouter, Navigate, RouterProvider } from "react-router-dom";

// Only the start screen is eager so the first paint has nothing to wait on;
// the rest load as the guest walks the flow.
import StartPage from "../pages/StartPage";

const TemplatePage = lazy(() => import("../pages/TemplatePage"));
const CameraPage = lazy(() => import("../pages/CameraPage"));
const ResultPage = lazy(() => import("../pages/ResultPage"));

const wrap = (element) => (
  <Suspense fallback={<div className="h-dvh app-bg" />}>{element}</Suspense>
);

// Module scope, not inside a component: created once. Hash routing so the
// build runs from any folder (or file server) with no rewrite rules.
const router = createHashRouter([
  { path: "/", element: <StartPage /> },
  { path: "/template", element: wrap(<TemplatePage />) },
  { path: "/camera", element: wrap(<CameraPage />) },
  { path: "/result", element: wrap(<ResultPage />) },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function MainRoutes() {
  return <RouterProvider router={router} />;
}
