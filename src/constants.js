export const URL = "https://openrouter.ai/api/v1/chat/completions";

// The API key is read from the environment, never committed to the repo.
// For local development, copy `.env.example` to `.env` and set
// VITE_OPENROUTER_API_KEY there (`.env` is git-ignored).
//
// NOTE: any key used from browser code is visible to anyone who opens
// the deployed site, env var or not. For a real deployment, put the key
// behind a small backend proxy and call that from the frontend instead.
export const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY ?? "";

export const HAS_API_KEY = API_KEY.trim().length > 0;
