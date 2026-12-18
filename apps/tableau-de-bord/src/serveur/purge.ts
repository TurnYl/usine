import { and, eq, isNotNull, lt, or } from "drizzle-orm";
import type { Base } from "@/db/client";
import { anomalie, evenement, journalConnexion, nonce, notification, session, validation, verification } from "@/db/schema";

const JOUR = 24 * 3600_000;

/** SEC-12 : purge à 90 jours (événements, anomalies, journal, notifications, validations réglées), nonces à 15 min. */
export async function purger(db: Base, maintenant = new Date()): Promise<void> {
  const t = maintenant.getTime();
  const limite = new Date(t - 90 * JOUR);
  await db.delete(evenement).where(lt(evenement.recuLe, limite));
  await db.delete(anomalie).where(lt(anomalie.quand, limite));
  await db.delete(journalConnexion).where(lt(journalConnexion.quand, limite));
  await db.delete(notification).where(lt(notification.creeLe, limite));
  await db.delete(validation).where(and(eq(validation.statut, "resolue"), isNotNull(validation.resolueLe), lt(validation.resolueLe, limite)));
  await db.delete(validation).where(lt(validation.demandeeLe, limite));
  await db.delete(nonce).where(lt(nonce.recuLe, new Date(t - 15 * 60_000)));
  await db.delete(session).where(lt(session.expiresAt, maintenant));
  await db.delete(verification).where(or(lt(verification.expiresAt, maintenant)));
}
