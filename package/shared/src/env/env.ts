  import type { ZodObject, ZodRawShape } from "zod";

  type EnvOptions = {
    source?: NodeJS.ProcessEnv;
    serviceName?: string;
  };

  type SchemaOutput<TSchema extends ZodRawShape> = ZodObject<TSchema>["_output"];

  export const createEnv = <TSchema extends ZodRawShape>(schema: ZodObject<TSchema>,
    options: EnvOptions = {}
  ): SchemaOutput<TSchema> => {
    const { source = process.env, serviceName = "service" } = options;

    const parsed = schema.safeParse(source);

    if (!parsed.success) {
    const formatedErrors = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
    const formatted = Object.entries(formatedErrors)
      .map(([key, messages]) => `  ${key}: ${messages?.join(", ") || "invalid"}`)
      .join("\n");

    throw new Error(
      `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `  ❌ Environment variables validation failed:  (${serviceName})\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `${formatted}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`
    );
  }

    return parsed.data;
  }
export type EnvSchema<TShape extends ZodRawShape> = ZodObject<TShape>;