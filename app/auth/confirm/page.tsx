"use client"

import {useEffect, useState, type FormEvent} from "react";
import {useRouter} from "next/navigation";
import Navbar from "@/components/navbar/navbar";
import { amplifyStudentAuth, finishStudentSignIn, finishStudentSignUp, PENDING_STUDENT_AUTH_KEY, type PendingStudentAuth } from "../login-sign-up-logic/student-auth";
import AuthForm from "@/components/auth-form/auth-form";
import {Key} from "lucide-react";
import { RolloutStrategy } from "aws-cdk-lib/aws-appconfig";


export default function ConfirmPage(){
    const router = useRouter();
    const [pending, setPending] = useState<PendingStudentAuth | null>(null);
    const [code, setCode] = useState("");


    //useEffect runs on first load of the page or on reload
    useEffect(()=>{
        const saved = sessionStorage.getItem(PENDING_STUDENT_AUTH_KEY);
        if(!saved){
            router.replace("/auth/login");
            return;
        }
        try{
            const parsed = JSON.parse(saved);
            setPending(parsed);

        }catch{
            sessionStorage.removeItem(PENDING_STUDENT_AUTH_KEY);
            router.replace("/auth/login");
        }
    }, [router]);

    
    async function handleCode(code: string){
        if(!pending){
            return;
        }
        if(pending.mode == "signUp"){
            await finishStudentSignUp(amplifyStudentAuth, pending.email, code);
        }else{
            await finishStudentSignIn(amplifyStudentAuth, code);
        }
        sessionStorage.removeItem(PENDING_STUDENT_AUTH_KEY);
        router.replace("/");

    }

    return(
        <div>
            <Navbar />
            <AuthForm
          title="Sign Up"
          buttonText="Sign Up"
          fields={[
            {
              label: "Code",
              Icon: Key,
              type: "code",
              customPlaceHolder: "Enter The Code Sent To Your Email",
            },
          ]}
          onSubmit={handleCode}
        />
        </div>
    )

    
}