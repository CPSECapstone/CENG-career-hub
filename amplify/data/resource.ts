//defines the type of access a user has to the data resource
import { type ClientSchema, defineData } from "@aws-amplify/backend";
import { postConfirmation } from "../auth/post-confirmation/resource";
import { schema as generatedSqlSchema } from "./schema.sql";

const schema = generatedSqlSchema
  .setAuthorization((models) => [
    models.departments.authorization((allow) => [
      allow.authenticated().to(["read"]),
    ]),
    models.newsletters.authorization((allow) => [
      allow.authenticated().to(["read"]),
    ]),
    models.opportunities.authorization((allow) => [
      allow.authenticated().to(["read"]),
    ]),
  ])
  .authorization((allow) => [allow.resource(postConfirmation)]);

export type Schema = ClientSchema<typeof schema>;

//tells amplify to use 'userPool' aka a login token for authorization to access the data resources
export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});