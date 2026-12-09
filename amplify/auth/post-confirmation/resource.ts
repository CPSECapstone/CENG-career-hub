//this tells amplify to create a post-confirmation lambda function
//that will properly create our user within our database.

import { defineFunction } from "@aws-amplify/backend";

export const postConfirmation = defineFunction({
	name: "post-confirmation",
	timeoutSeconds: 5,
	memoryMB: 1024,
});
