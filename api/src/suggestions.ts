import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

export type Suggestion = {
  discord_user_id: string;
  username: string;
  text: string;
  created_at: string;
  updated_at: string;
  status: "pending" | "reviewed";
};

export function suggestionStore(args: { region: string; tableName: string }) {
  const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: args.region }));
  const table = args.tableName;

  return {
    async getByUser(discord_user_id: string): Promise<Suggestion | null> {
      const out = await ddb.send(
        new GetCommand({
          TableName: table,
          Key: { discord_user_id }
        })
      );
      return (out.Item as Suggestion | undefined) ?? null;
    },

    async createStrict(input: Omit<Suggestion, "status">): Promise<void> {
      await ddb.send(
        new PutCommand({
          TableName: table,
          Item: { ...input, status: "pending" },
          ConditionExpression: "attribute_not_exists(discord_user_id)"
        })
      );
    },

    async upsertEditable(input: Omit<Suggestion, "status" | "created_at"> & { now: string }): Promise<void> {
      await ddb.send(
        new UpdateCommand({
          TableName: table,
          Key: { discord_user_id: input.discord_user_id },
          UpdateExpression: "SET #u = :u, #t = :t, #updated = :updated, #status = if_not_exists(#status, :pending), #created = if_not_exists(#created, :created)",
          ExpressionAttributeNames: {
            "#u": "username",
            "#t": "text",
            "#updated": "updated_at",
            "#status": "status",
            "#created": "created_at"
          },
          ExpressionAttributeValues: {
            ":u": input.username,
            ":t": input.text,
            ":updated": input.now,
            ":created": input.now,
            ":pending": "pending"
          }
        })
      );
    }
  };
}
