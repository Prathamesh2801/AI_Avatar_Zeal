export const API_BASE_URL = "http://localhost:8080/api";

export const API_TIMEOUT_MS = 120_000;

export const API_BASE = new URL(
  API_BASE_URL.replace(/\/*$/, "/"),
  window.location.href,
);
