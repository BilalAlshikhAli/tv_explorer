"use server";

import { redirect } from "next/navigation";
import { auth } from "./server";

export type AuthActionState = {
  error?: string;
};

export async function signIn(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const { error } = await auth.signIn.email({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });

  if (error) {
    return { error: error.message || "Invalid email or password." };
  }

  redirect("/");
}

export async function signInAsGuest(
  _previousState: AuthActionState,
): Promise<AuthActionState> {
  const { error } = await auth.signIn.email({
    email: "muster.max@mail.com",
    password: "max123456",
  });

  if (error) {
    return { error: error.message || "Guest sign-in failed." };
  }

  redirect("/shows");
}

export async function signUp(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const { error } = await auth.signUp.email({
    name: String(formData.get("name")),
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });

  if (error) {
    return { error: error.message || "Account creation failed." };
  }

  redirect("/");
}

export async function signOut() {
  const { error } = await auth.signOut();

  if (error) {
    throw new Error(error.message);
  }

  redirect("/auth/sign-in");
}
