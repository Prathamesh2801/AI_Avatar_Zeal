// The event: name, logos, every on-screen string and the hardware settings.
// Together with theme.css (colours/font) and templates.js, this folder is the
// whole event. A new event replaces src/event/ and nothing else.

import Logo from "./assets/logo.png";
import GroupeLogo from "./assets/groupe.png";

export const event = {
  name: "Publicis Paddock",

  // Hardware seams — the only knobs that differ between a kiosk and a tablet.
  // "9/16" locks the layout to a portrait kiosk frame (letterboxed elsewhere);
  // null fills whatever screen it runs on.
  stageRatio: "9/16",
  // Return to the start screen after this long without a touch. 0 = never
  // (hand-held tablet, staffed booth).
  idleSeconds: 60,
  countdownSeconds: 3,

  // The event's own logo: large and centred on the start screen, smaller at
  // the top of every other screen.
  logo: Logo,
  // Sponsor / host logos, stacked in the top-right corner of every screen.
  // [] for none. The start screen's hero cycles through templates.js.
  partnerLogos: [{ src: GroupeLogo, alt: "Publicis Groupe" }],

  text: {
    tagline: "Ignite to full throttle",
    titleLead: "The AI",
    titleAccent: "Photo Booth",
    subtitle: "Step in. Get a photo. Become an F1 driver.",
    start: "Start Experience",
    chooseTitle: "Choose your driver",
    captureHint: "Look at the camera and smile",
    capture: "Take photo",
    previewTitle: "Looking good?",
    retake: "Retake",
    submit: "Looks good",
    working: "Crafting your F1 portrait…",
    workingSub: "This takes a few seconds",
    resultTitle: "Welcome to the grid",
    startOver: "Start over",
  },
};
