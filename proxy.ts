// proxy.ts
import { fetchAuthSession } from "aws-amplify/auth/server";
import { NextRequest, NextResponse } from "next/server";
import { runWithAmplifyServerContext } from "@/lib/amplify/server";

export async function proxy(request: NextRequest) {
	const response = NextResponse.next();

	const authenticated = await runWithAmplifyServerContext({
		nextServerContext: { request, response },
		operation: async (contextSpec) => {
			try {
				const session = await fetchAuthSession(contextSpec);

				return Boolean(
					session.tokens?.accessToken && session.tokens?.idToken
				);
			} catch {
				return false;
			}
		},
	});

	if (!authenticated) {
		return NextResponse.redirect(new URL("/auth/login", request.url));
	}

	return response;
}

export const config = {
	matcher: ["/protected/:path*"],
};
