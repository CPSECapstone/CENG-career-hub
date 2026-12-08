
import {StudentAuth, studentSignUp, finishStudentSignUp, studentSignIn, finishStudentSignIn } from "../../auth/login-sign-up-logic/student-auth";
import { beforeEach,  describe, expect, it, vi } from "vitest";

describe("studentAuth", () => {
  let mockAuth: StudentAuth;
  beforeEach(()=>{
    mockAuth = {
      signUp: vi.fn().mockResolvedValue({ nextStep: { signUpStep: "CONFIRM_SIGN_UP" } }),
      signIn: vi.fn().mockResolvedValue({ nextStep: { signInStep: "CONFIRM_SIGN_IN_WITH_EMAIL_CODE" } }),
      confirmSignUp: vi.fn().mockResolvedValue({ nextStep: { signUpStep: "COMPLETE_AUTO_SIGN_IN" } }),
      confirmSignIn: vi.fn().mockResolvedValue({ nextStep: { signInStep: "DONE" } }),
      autoSignIn: vi.fn().mockResolvedValue({ nextStep: { signInStep: "DONE" } }),
    };
  });
  //sign up unit tests

  it("Signs Up User with Valid Email", async () => {

    await studentSignUp(mockAuth,"signUp@calpoly.edu");

    expect(mockAuth.signUp).toHaveBeenCalledWith({
      username: "signUp@calpoly.edu",
      options: {
        userAttributes: { email: "signUp@calpoly.edu"},
        autoSignIn: { authFlowType: "USER_AUTH" },
      },
    });
  });



  it("rejects a non-Cal Poly email", async () => {
    await expect(
      studentSignUp(mockAuth, "person@gmail.com"),
    ).rejects.toThrow("Please use your Cal Poly email address.");

    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  it("rejects an empty email", async () => {
    await expect(
      studentSignUp(mockAuth, ""),
    ).rejects.toThrow("Email is required");

    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  //sign in user tests

  it("Signs in a user with a valid email", async () =>{
    await expect(studentSignIn(mockAuth, "signIn@calpoly.edu"));
    expect(mockAuth.signIn).toHaveBeenCalledWith({
      username: "signIn@calpoly.edu",
      options: {
        authFlowType: "USER_AUTH",
        preferredChallenge: "EMAIL_OTP",
      },
    })
  });

  it("rejects login for a student without an account", async () => {
    const userNotFound = new Error("User does not exist");
    userNotFound.name = "UserNotFoundException";
    vi.mocked(mockAuth.signIn).mockRejectedValueOnce(userNotFound);
    await expect(
      studentSignIn(mockAuth, "notuser@calpoly.edu"),
    ).rejects.toThrow("No account found for this email. Please sign up first.");
  });

  //finalStudent SignUp/SignIn unit tests (aka code entering)
  it("Accepts valid sign up code", async()=>{
    await expect(finishStudentSignUp(mockAuth, "signUp@calpoly.edu", "totallyrealcode"));
    expect(mockAuth.confirmSignUp).toHaveBeenCalledWith({
      username: "signUp@calpoly.edu",
      confirmationCode: "totallyrealcode",
    });
  });
  it("Auto signs up", async()=>{
    await expect(finishStudentSignUp(mockAuth, "signUp@calpoly.edu", "totallyrealcode"));
    expect(mockAuth.autoSignIn).toHaveBeenCalledOnce();
  });

  it("Accepts valid sign in code", async()=>{
    await expect(finishStudentSignIn(mockAuth, "totallyrealcode"));
    expect(mockAuth.confirmSignIn).toHaveBeenCalledWith({
      challengeResponse: "totallyrealcode",
    });
  });

  it("Rejects an invalid sign up code", async () =>{
    const invalidCode = new Error("Invalid Verification Code");
    invalidCode.name = "CodeMismatchException";
    vi.mocked(mockAuth.confirmSignUp).mockRejectedValueOnce(invalidCode);
    await expect(finishStudentSignUp(mockAuth, "signUp@calpoly.edu", "badcode")).rejects.toThrow("The code you entered is incorrect. Please try again.");
  });
});

