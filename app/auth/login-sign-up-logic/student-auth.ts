//student login/signup logic

import {
	autoSignIn,
	confirmSignIn,
	confirmSignUp,
	signIn,
	signUp,
	getCurrentUser,
} from "aws-amplify/auth";

//determines which auth function to call
export type PendingStudentAuth = {
	email: string;
	mode: "Log In" | "Sign Up";
};

export type FinishSignUpResult = "signedIn" | "confirmedNeedsSignIn";

//names the item for the browser (so we know which type of code we're expecting)
export const PENDING_STUDENT_AUTH_KEY = "student-auth";

// so we can isolate auth logic and mock easier in tests
export type StudentAuth = {
	signUp: typeof signUp;
	confirmSignUp: typeof confirmSignUp;
	signIn: typeof signIn;
	confirmSignIn: typeof confirmSignIn;
	autoSignIn: typeof autoSignIn;
	getCurrentUser: typeof getCurrentUser;
};

//reconnects the amplify functions to the StudentAuth functions
export const amplifyStudentAuth: StudentAuth = {
	signUp,
	signIn,
	confirmSignUp,
	confirmSignIn,
	autoSignIn,
	getCurrentUser,
};

//converts the many amplify error messages to user friendly messages
function userErrorMessages(error: unknown, defaultError: string): string {
	const errorName = error instanceof Error ? error.name : undefined;
	switch (errorName) {
		case "UserNotFoundException":
			return "No account found for this email. Please sign up first.";
		case "UsernameExistsException":
			return "An account already exists with this email. Please log in instead";
		case "CodeDeliveryFailureException":
			return "We failed to send the verification code. Please try again shortly.";
		case "CodeMismatchException":
			return "The code you entered is incorrect. Please try again.";
		case "ExpiredCodeException":
			return "The code you entered is expired. Please send a new code.";
		case "TooManyRequestsException":
		case "LimitExceededException":
			return "Too many attempts. Please wait a few minutes before trying again.";
		case "UserAlreadyAuthenticatedException":
			return "You are already signed in.";
		default:
			return defaultError;
	}
}

//might need to grow once we implement recruiter whitelisting
function studentEmailIsValid(email: string): string {
	if (!email || email.trim() === "" || !email.includes("@")) {
		throw new Error("Email is required");
	}
	if (!email?.endsWith("@calpoly.edu")) {
		throw new Error("Please use your Cal Poly email address.");
	}
	return email;
}

//signs up a student with the given email address
//if it's not cal poly then it's invalid
export async function studentSignUp(
	auth: StudentAuth,
	email: string
): Promise<PendingStudentAuth> {
	const validEmail = studentEmailIsValid(email);

	try {
		const { nextStep } = await auth.signUp({
			username: validEmail,
			options: {
				userAttributes: {
					email: validEmail,
				},
				autoSignIn: {
					authFlowType: "USER_AUTH",
				},
			},
		});
		if (nextStep.signUpStep === "CONFIRM_SIGN_UP") {
			return { email: validEmail, mode: "Sign Up" };
		}
	} catch (error) {
		throw new Error(
			userErrorMessages(error, "Sign up failed. Please try again.")
		);
	}
	throw new Error("Failed to send the sign up email code. Please try again.");
}

//this handles the sign-in code and also creates account (then auto logs in with new created account)

export async function finishStudentSignUp(
	auth: StudentAuth,
	email: string,
	code: string
): Promise<FinishSignUpResult> {
	try {
		const { nextStep } = await auth.confirmSignUp({
			username: email,
			confirmationCode: code.trim(),
		});

		if (nextStep.signUpStep === "DONE") {
			return "confirmedNeedsSignIn";
		}

		if (nextStep.signUpStep !== "COMPLETE_AUTO_SIGN_IN") {
			throw new Error("Account confirmation could not be completed.");
		}

		try {
			const { nextStep: autoSignInNextStep } = await auth.autoSignIn();

			if (autoSignInNextStep.signInStep === "DONE") {
				return "signedIn";
			}

			return "confirmedNeedsSignIn";
		} catch (error) {
			if (error instanceof Error && error.name === "AutoSignInException") {
				try {
					await auth.getCurrentUser();
					return "signedIn";
				} catch {
					return "confirmedNeedsSignIn";
				}
			}

			throw error;
		}
	} catch (error) {
		console.error("Raw post-signup error:", error);

		throw new Error(
			userErrorMessages(
				error,
				"Something went wrong. Please try to send the code again."
			)
		);
	}
}

//given email address, sign in with a code
export async function studentSignIn(
	auth: StudentAuth,
	email: string
): Promise<PendingStudentAuth> {
	const validEmail = studentEmailIsValid(email);

	try {
		const { nextStep } = await auth.signIn({
			username: validEmail,
			options: {
				authFlowType: "USER_AUTH",
				preferredChallenge: "EMAIL_OTP",
			},
		});
		if (nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_EMAIL_CODE") {
			return { email: validEmail, mode: "Log In" };
		}
	} catch (error) {
		console.error("Raw sign-in error:", error);
		throw new Error(
			userErrorMessages(
				error,
				"Failed to sign in at this time. Please try again shortly."
			)
		);
	}
	throw new Error("Failed to send the sign in email code. Please try again.");
}
//this handles the sign-in code
export async function finishStudentSignIn(
	auth: StudentAuth,
	code: string
): Promise<void> {
	try {
		const { nextStep } = await auth.confirmSignIn({
			challengeResponse: code.trim(),
		});

		if (nextStep.signInStep === "DONE") {
			return;
		}
	} catch (error) {
		console.error("Raw sign-in error:", error);
		throw new Error(
			userErrorMessages(
				error,
				"Something went wrong. Please send a new code and try again."
			)
		);
	}
}
