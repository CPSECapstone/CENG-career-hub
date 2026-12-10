"use client";

import "@/components/navbar/navbar.css";
import { getCurrentUser, signOut } from "aws-amplify/auth";
import Link from "next/link";
import { Bell, BriefcaseBusiness } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
	const router = useRouter();
	const [signedIn, setSignedIn] = useState<boolean | null>(false);

	useEffect(() => {
		let active = true;

		getCurrentUser()
			.then(() => {
				if (active) setSignedIn(true);
			})
			.catch(() => {
				if (active) setSignedIn(false);
			});

		return () => {
			active = false;
		};
	}, []);

	async function handleSignOut() {
		try {
			await signOut();

			setSignedIn(false);
			router.replace("/auth/login");
			router.refresh();
		} catch (error) {
			console.error("Sign out failed:", error);
		}
	}
	return (
		<nav className="navbar">
			<Link className="logo" href="/">
				<BriefcaseBusiness size={22} strokeWidth={1.7} />
				<span>CENG Career Hub</span>
			</Link>
			<div className="nav-links">
				<Link href="/">Home</Link>
				<Link href="/jobs">Jobs</Link>
				<Link href="/events">Events</Link>
				<Link href="/chat">Chat</Link>
			</div>
			<div className="nav-links">
				<button>
					<Bell size={17} />
				</button>
				{signedIn === true ? (
					<>
						<button type="button" onClick={handleSignOut}>
							Sign out
						</button>
						<Link className="profile-button" href="/student-profile">
							Profile
						</Link>
					</>
				) : signedIn === false ? (
					<Link href="/auth/login">Login</Link>
				) : null}
			</div>
		</nav>
	);
}
