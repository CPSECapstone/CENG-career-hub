"use client";
import AuthForm from "@/components/auth-form/auth-form";
import Navbar from "@/components/navbar/navbar";
import {PENDING_STUDENT_AUTH_KEY, amplifyStudentAuth, studentSignUp } from "@/app/auth/login-sign-up-logic/student-auth";
import {useRouter} from "next/navigation";
import { Mail } from "lucide-react";



export default function Signup() {
  const router = useRouter();
  async function handleSignUp(email: string): Promise<void> {
    const pending = await studentSignUp(amplifyStudentAuth, email);
    sessionStorage.setItem(PENDING_STUDENT_AUTH_KEY, JSON.stringify(pending));
    router.push("/auth/confirm");
  }


  return (
    <div className="cover-photo">
      <div>
        <Navbar />
        <AuthForm
          title="Sign Up"
          buttonText="Sign Up"
          fields={[
            {
              label: "Email",
              Icon: Mail,
              type: "email",
              customPlaceHolder: "Enter your email",
            },
          ]}
          onSubmit={handleSignUp}
        />
      </div>
    </div>
  );
}

