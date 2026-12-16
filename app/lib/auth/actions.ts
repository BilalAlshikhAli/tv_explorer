"use server";

import { redirect } from "next/navigation";
import { auth } from "./server";

export async function signOut() {
  const { error } = await auth.signOut();

  if (error) {
    throw new Error(error.message);
  }

  redirect("/auth/sign-in");
}
