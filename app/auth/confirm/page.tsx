"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar/navbar";
import {
	amplifyStudentAuth,
	finishStudentSignIn,
	finishStudentSignUp,
	PENDING_STUDENT_AUTH_KEY,
	type PendingStudentAuth,
} from "../login-sign-up-logic/student-auth";
import AuthForm from "@/components/auth-form/auth-form";
import { Key } from "lucide-react";

export default function ConfirmPage() {
	const router = useRouter();
	const [pending, setPending] = useState<PendingStudentAuth | null>(null);
	const [title, setTitle] = useState("");

	//useEffect runs on first load of the page or on reload
	useEffect(() => {
		const saved = sessionStorage.getItem(PENDING_STUDENT_AUTH_KEY);
		if (!saved) {
			router.replace("/auth/login");
			return;
		}
		try {
			const parsed = JSON.parse(saved);
			setPending(parsed);
		} catch {
			sessionStorage.removeItem(PENDING_STUDENT_AUTH_KEY);
			router.replace("/auth/login");
		}
	}, [router]);

	async function handleCode(code: string) {
		if (!pending) {
			return;
		}

		if (pending.mode === "Sign Up") {
			const result = await finishStudentSignUp(
				amplifyStudentAuth,
				pending.email,
				code
			);

			sessionStorage.removeItem(PENDING_STUDENT_AUTH_KEY);

			router.replace(
				result === "signedIn" ? "/" : "/auth/login?confirmed=1"
			);

			return;
		}

		await finishStudentSignIn(amplifyStudentAuth, code);

		sessionStorage.removeItem(PENDING_STUDENT_AUTH_KEY);
		router.replace("/");
	}

	return (
		<div className="cover-photo">
			<Navbar />
			<AuthForm
				title={pending ? pending.mode : "Enter code"}
				buttonText={pending ? pending.mode : "Enter code"}
				fields={[
					{
						label: "Enter Code",
						Icon: Key,
						type: "code",
						customPlaceHolder: "Enter The Code Sent To Your Email",
					},
				]}
				onSubmit={handleCode}
			/>
		</div>
	);
}
