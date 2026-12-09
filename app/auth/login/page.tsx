"use client";

import {
	amplifyStudentAuth,
	studentSignIn,
	PENDING_STUDENT_AUTH_KEY,
} from "@/app/auth/login-sign-up-logic/student-auth";
import AuthForm from "@/components/auth-form/auth-form";
import Navbar from "@/components/navbar/navbar";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { Suspense } from "react";

function JustSignedUp() {
	const urlParams = useSearchParams();
	const signedUp = urlParams.get("confirmed") == "1";
	if (!signedUp) {
		return null;
	}
	return (
		<p className="mt-6 text-center text-green-600">
			You've sucessfully signed up. Please Log in to continue.
		</p>
	);
}

export default function Login() {
	const router = useRouter();

	async function handleLogin(email: string): Promise<void> {
		const pending = await studentSignIn(amplifyStudentAuth, email);

		sessionStorage.setItem(PENDING_STUDENT_AUTH_KEY, JSON.stringify(pending));
		router.push("/auth/confirm");
	}

	return (
		<div className="cover-photo">
			<div>
				<Navbar />
				<AuthForm
					title="Login"
					buttonText="Login"
					fields={[
						{
							label: "Email",
							Icon: Mail,
							type: "email",
							customPlaceHolder: "Enter your email",
						},
					]}
					onSubmit={handleLogin}
					bottomText="Don't have an account?"
					bottomButtonText="Sign Up"
					onBottomButtonClick={() => router.push("/auth/sign-up")}
				/>
				<Suspense fallback={null}>
					<JustSignedUp />
				</Suspense>
			</div>
		</div>
	);
}
