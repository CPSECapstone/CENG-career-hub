//sets up the pre-sign-up function for the auth resource
//this tells amplify to create a pre-sign-up lambda function
//that ensures that the user enters the correct data for our database

import { defineFunction } from "@aws-amplify/backend";

export const preSignUp = defineFunction({
	name: "pre-sign-up",
});
