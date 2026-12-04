//pretty much the business logic we wish to enforce for sign-ups
//for now this is just for students

type PreSignUpEvent = {
  request: {
    userAttributes: {
      email?: string;
    };
  };
};
export const handler = async (event: PreSignUpEvent) => {
  const email = event.request.userAttributes.email?.toLowerCase();
  if(!email || email.trim() === "" || !email.includes("@")){
    throw new Error("Email is required");
  }
  if (!email?.endsWith("@calpoly.edu")) {
    throw new Error("Please use your Cal Poly email address.");
  }

  return event;
};