import { defineCollection } from "@navin_hill/content";
import { z } from "zod";

/** Typed blog collection shared by the Node server, Worker and build-time SEO endpoints. */
export const blogCollection = defineCollection({
  name: "blog",
  routePrefix: "/blog",
  schema: z
    .object({
      title: z.string().min(1),
      description: z.string().optional(),
    })
    .passthrough(),
  seo: { titleField: "title", descriptionField: "description" },
});

export const contentCollections = [blogCollection];
