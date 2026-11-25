"use server";

import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import { deleteSession, readToken } from "@/lib/session";

export async function logout() {
  await deleteSession();
  redirect("/login");
}

// Bonus 3 (API branch lab9-extras): revoke every token of this user, then drop the cookie.
export async function logoutAll() {
  const token = await readToken();
  if (token) {
    // 204 - all tokens revoked; 401 - the token was already invalid: either way we log out
    await fetch(`${API_URL}/auth/logout-all`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  }
  await deleteSession();
  redirect("/login");
}
