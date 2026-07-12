import { auth } from "../../firebase";

/** Prefer a fresh Firebase ID token; fall back to localStorage. */
export async function getAuthToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (user) {
    return user.getIdToken();
  }
  return localStorage.getItem("authToken");
}
