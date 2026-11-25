"use server";

import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import { saveToken } from "@/lib/session";

export type LoginState = { error?: string; email?: string } | undefined;

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email"));
  // A form (username/password), not JSON: the same format as try_auth.py.
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    body: new URLSearchParams({
      username: email,
      password: String(formData.get("password")),
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    // one text for any failure, as in the API; the e-mail goes back to the form
    return { error: "Invalid e-mail or password", email };
  }
  const { access_token } = await res.json();
  await saveToken(access_token, 15 * 60);
  // not inside try/catch: redirect works by throwing
  redirect("/account");
}
