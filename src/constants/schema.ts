import z from "zod";

export const baseSchemaType = z.object({
  body: z.any(),
  params: z.any(),
  query: z.any(),
});
