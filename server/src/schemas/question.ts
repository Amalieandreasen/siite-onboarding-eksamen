import { z } from "zod";

export const questionSchema = z
  .object({
    moduleId: z.int().positive(),
    category: z.string().trim().min(1),
    language: z.string().regex(/^[a-z]{2}$/),
    text: z.string().trim().min(1),
    options: z.array(z.string().trim().min(1)).min(2).max(6),
    correctOption: z.int().min(0),
    explanation: z.string().trim().min(1),
    sectionRef: z.string().trim().min(1).optional(),
  })

  .refine((question) => question.correctOption < question.options.length, {
    message: "correctOption skal pege på en svarmulighed",
    path: ["correctOption"],
  });

export type QuestionInput = z.infer<typeof questionSchema>;
