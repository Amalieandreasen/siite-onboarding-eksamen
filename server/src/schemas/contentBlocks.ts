import { z } from "zod";

// Typerne af indholdsblokke i et modul. Bruges til at tjekke indholdet,
// før det gemmes i content_blocks (JSONB), som databasen kun tjekker er en liste

const textBlock = z.object({
  type: z.literal("text"),
  heading: z.string().trim().min(1).optional(),
  body: z.string().trim().min(1),
});

const videoBlock = z.object({
  type: z.literal("video"),
  title: z.string().trim().min(1),
  src: z.string().trim().min(1),
  durationSeconds: z.int().positive().optional(),
});

const walkthroughBlock = z.object({
  type: z.literal("walkthrough"),
  title: z.string().trim().min(1),
  steps: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        body: z.string().trim().min(1),
      }),
    )
    .min(1),
});

export const contentBlockSchema = z.discriminatedUnion("type", [
  textBlock,
  videoBlock,
  walkthroughBlock,
]);

// type afgør, hvilke felter en blok skal have
export const contentBlocksSchema = z.array(contentBlockSchema);
export type ContentBlock = z.infer<typeof contentBlockSchema>;
