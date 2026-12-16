// The event: name, logos, every on-screen string and the hardware settings.
// Together with theme.css (colours/font) and templates.js, this folder is the
// whole event. A new event replaces src/event/ and nothing else.

import { PawPrint } from "lucide-react";
import Logo from "./assets/logo.png";

export const event = {
  name: "International Herbal Fair Bhopal 2026",

  // Hardware seams. "9/16" locks the layout to a portrait kiosk frame
  // (letterboxed elsewhere); null fills whatever screen it runs on — here the
  // guest's tablet or phone, and the TV.
  stageRatio: null,
  // The big screen (#/tv): a 12 x 8 ft LED wall, so 3:2. Designed at 1920x1280
  // and scales to any 3:2 resolution; on another shape it is centred, never
  // stretched (on a 1920x1080 output: a 1620x1080 picture in the middle).
  tvRatio: "3/2",
  // Return to the start screen after this long without a touch. 0 = never:
  // the tablet is handed over by staff, and the native camera app sits in
  // front of this page for as long as the guest needs.
  idleSeconds: 0,
  // How long the TV keeps a finished portrait and its QR code before going
  // back to the attract screen. 0 = until the next guest.
  tvHoldSeconds: 120,

  // The event's own logo, centred at the top of every screen. It keeps its
  // marigold panel: its dark green and brown lettering needs it on this theme.
  logo: Logo,
  // Sponsor / host logos, stacked in the top-right corner of every screen.
  partnerLogos: [],

  // Drawn along the progress trail while the portrait is made.
  progressIcon: PawPrint,

  text: {
    title: "Step into the wild",
    subtitle: "Take a photo and meet the animals of the forest",
    start: "Start",
    genderTitle: "Who is in the photo?",
    genderSub: "Choose one to see your forest portraits",
    chooseTitle: "Who will you meet?",
    next: "Next",
    captureHint: "Hold the camera at eye level, with your face in good light",
    capture: "Open camera",
    previewTitle: "Happy with this photo?",
    retake: "Retake",
    submit: "Use photo",
    working: "Walking into the forest…",
    workingSub: "Watch the big screen for your portrait",
    // Keyed by the server's pipeline step names.
    steps: {
      swap: "Putting you in the picture",
      background: "Clearing the background",
      enhance: "Sharpening the details",
    },
    resultTitle: "You made it into the wild",
    resultSub: "Scan the QR code with your phone to take it home",
    startOver: "Next guest",

    tvAttractTitle: "Get your portrait with the wild",
    tvAttractSub: "Pick an animal on the tablet, take a photo, and see yourself here",
    tvWorking: "Someone is walking into the forest…",
    tvReadyTitle: "Take it home",
    tvReadySub: "Point your phone camera at the code to open and save your portrait",
    tvViewed: "Opened on a phone",
    tvFailedTitle: "That one got away",
    tvFailedSub: "Please try again on the tablet",
    tvOffline: "Reconnecting to the booth server…",
  },
};
