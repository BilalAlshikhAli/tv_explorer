"use client";
import Link from "next/link";
import { authClient } from "@/app/lib/auth/client";
import { isAuthApiError } from "@neondatabase/auth/next";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SignUpPage() {

    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    // React clears the form after the action, so keep what was typed and use it as defaultValue
    const [values, setValues] = useState({ name: "", email: "" });

    async function onSubmit(formData: FormData) {
        setError(null);
        setValues({ name: String(formData.get("name")), email: String(formData.get("email")) });

        try {
            await authClient.signUp.email({
                name: String(formData.get("name")),
                email: String(formData.get("email")),
                password: String(formData.get("password")),
            })
        } catch (err) {
            if (isAuthApiError(err)) {
                const emailTaken =
                    err.code === "user_already_exists" ||
                    err.code === "email_exists" ||
                    err.message.toLowerCase().includes("already exists");
                
                    console.log(err.code);

                if (emailTaken) {
                    setError("An account with this e-mail already exists.");
                } else if (err.code === "weak_password") {
                    setError("Password must be at least 8 characters.");
                } else {
                    setError(err.message || "Sign up failed. Please try again.");
                }
            } else {
                setError("Could not reach the server. Please try again.");
            }
            return;
        }

        router.replace("/");
    }

    return (
        <form
            action={onSubmit}
            className="mx-auto mt-10 flex w-80 flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-lg"
        >
            <h2 className="text-center text-2xl font-bold text-gray-900">Sign up</h2>
            {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
                Name
                <input
                    type="text"
                    name="name"
                    defaultValue={values.name}
                    placeholder="First/Last name"
                    required
                    className="rounded-lg border border-gray-300 px-3 py-2 font-normal text-gray-900 placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
                E-Mail
                <input
                    type="email"
                    name="email"
                    defaultValue={values.email}
                    placeholder="tv-ex@movie.com"
                    required
                    className="rounded-lg border border-gray-300 px-3 py-2 font-normal text-gray-900 placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
                Password
                <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    required
                    className="rounded-lg border border-gray-300 px-3 py-2 font-normal text-gray-900 placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
            </label>
            <button
                type="submit"
                className="mt-2 w-full cursor-pointer rounded-lg bg-red-500 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-red-600 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
            >
                Create account
            </button>
            <p className="text-center text-sm text-gray-500">
                Already have an account?{" "}
                <Link href="/auth/sign-in" className="font-semibold text-red-500 hover:underline">
                    Login
                </Link>
            </p>
        </form>
    )
}