import { writeFileSync } from "node:fs";
import { z } from "zod";
import { contentBlocksSchema } from "../schemas/contentBlocks";

const jsonSchema = z.toJSONSchema(contentBlocksSchema);

writeFileSync(
  "content-blocks.schema.json",
  JSON.stringify(jsonSchema, null, 2),
);

console.log("content-blocks.schema.json er skrevet");
