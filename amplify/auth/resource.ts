//our new auth resource is defined here
//otp login is enabled
//triggers for proper businsess logic and user database entry creation are used
import { defineAuth } from "@aws-amplify/backend";
import { postConfirmation } from "./post-confirmation/resource";
import { preSignUp } from "./pre-sign-up/resource";

export const auth = defineAuth({
  loginWith: {
    email: {
      otpLogin: true,
    },
  },
  triggers: {
    preSignUp,
    postConfirmation,
  },
});
