"use server";

import { redirect } from "next/navigation";
import { auth } from "./server";

export async function signIn(formData: FormData) {
  const { error } = await auth.signIn.email({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });

  if (error) {
    throw new Error(error.message);
  }

  redirect("/");
}

export async function signUp(formData: FormData) {
  const { error } = await auth.signUp.email({
    name: String(formData.get("name")),
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });

  if (error) {
    throw new Error(error.message);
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
