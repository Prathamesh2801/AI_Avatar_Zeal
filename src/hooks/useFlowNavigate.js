import { useNavigate } from "react-router-dom";

/**
 * Navigate between booth screens with the page transition.
 *
 *   const go = useFlowNavigate();
 *   go("/camera", { state: { templateId } });      // forward: wipe left → right
 *   go("/", { back: true, replace: true });        // back: wipe right → left
 *
 * `viewTransition: true` makes React Router run the change inside the
 * browser's View Transitions API: it snapshots the old screen, renders the new
 * one, and the CSS in index.css animates between them (the diagonal wipe, plus
 * any element with the same `view-transition-name` on both screens morphing
 * from one to the other). Browsers without the API just switch instantly.
 *
 * The direction goes on <html data-nav> so the CSS can mirror the wipe.
 * Guard redirects (missing state → "/") use plain navigate: no animation.
 */
export function useFlowNavigate() {
  const navigate = useNavigate();
  return (to, { back = false, ...options } = {}) => {
    document.documentElement.dataset.nav = back ? "back" : "forward";
    navigate(to, { ...options, viewTransition: true });
  };
}
