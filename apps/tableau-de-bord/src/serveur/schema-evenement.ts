import { z } from "zod";
import { RE_OUTIL, RE_PROJET, RE_REFERENCE, TOKENS_MAX } from "../../protocole/commun.mjs";
import { IDS_AGENTS, POLES, TYPES_AVEC_OBJET, TYPES_EVENEMENT } from "@/lib/usine";

/** SEC-12 : schéma strict du corps signé. Champ inconnu (dont `titre`) → 400. */
const commun = {
  id: z.uuid(),
  seq: z.int().min(1).max(2 ** 31 - 1),
  horodatage: z.iso.datetime({ offset: true }),
};

const schemaBattement = z.object({ ...commun, type: z.literal("battement") }).strict();

const schemaTokens = z
  .object({
    entree: z.int().min(0).max(TOKENS_MAX).optional(),
    sortie: z.int().min(0).max(TOKENS_MAX).optional(),
    cache: z.int().min(0).max(TOKENS_MAX).optional(),
  })
  .strict();

const schemaAgent = z
  .object({
    ...commun,
    type: z.enum(TYPES_EVENEMENT),
    agent: z.enum(IDS_AGENTS),
    pole: z.enum(POLES),
    session: z.uuid(),
    projet: z.string().regex(RE_PROJET).optional(),
    outil: z.string().regex(RE_OUTIL).optional(),
    objet: z
      .string()
      .min(1)
      .max(120)
      .refine((v) => !/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(v), "une ligne")
      .optional(),
    reference: z.string().regex(RE_REFERENCE).optional(),
    tokens: schemaTokens.optional(),
  })
  .strict()
  .refine((e) => e.objet === undefined || TYPES_AVEC_OBJET.includes(e.type), { path: ["objet"] })
  .refine((e) => !["validation_demandee", "validation_resolue"].includes(e.type) || e.reference !== undefined, {
    path: ["reference"],
  });

export const schemaCorps = z.union([schemaBattement, schemaAgent]);
export type CorpsEvenement = z.infer<typeof schemaAgent>;
export type CorpsBattement = z.infer<typeof schemaBattement>;

export function estBattement(c: CorpsEvenement | CorpsBattement): c is CorpsBattement {
  return c.type === "battement";
}
