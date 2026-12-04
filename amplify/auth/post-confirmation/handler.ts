
import type { Schema } from "../../data/resource";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
//this is something amplify generates for the lambda function 
import { env } from "$amplify/env/post-confirmation";

const { resourceConfig, libraryOptions } =
  await getAmplifyDataClientConfig(env);

Amplify.configure(resourceConfig, libraryOptions);

const client = generateClient<Schema>();

type PostConfirmationEvent = {
  request: {
    userAttributes: {
      sub?: string;
      email?: string;
    };
  };
};

export const handler = async (event: PostConfirmationEvent) => {
  const userId = event.request.userAttributes.sub;
  const email = event.request.userAttributes.email;

  if (!userId) {
    throw new Error("Cognito did not sucessfully provide a user ID (no auth)");
  }

  const { data: existingUser, errors: getErrors } =
    await client.models.users.get({ id: userId });

  if (getErrors?.length) {
    throw new Error(getErrors.map((error) => error.message).join("; "));
  }

  //if user doesn't already exist, create the user in the database
  if (!existingUser) {
    const now = new Date().toISOString();

    const { errors: createErrors } = await client.models.users.create({
      id: userId,
      ...(email ? { email } : {}),
      created_at: now,
      updated_at: now,
    });

    if (createErrors?.length) {
      throw new Error(
        createErrors.map((error) => error.message).join("; ")
      );
    }
  }

  return event;
};