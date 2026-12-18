CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "anomalie" (
	"id" serial PRIMARY KEY NOT NULL,
	"quand" timestamp with time zone DEFAULT now() NOT NULL,
	"kid" text,
	"agent" text,
	"motif" text NOT NULL,
	"evenement_id" uuid,
	"vu_le" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "evenement" (
	"id" uuid PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"agent" text NOT NULL,
	"pole" text NOT NULL,
	"session" uuid NOT NULL,
	"seq" integer NOT NULL,
	"projet" text,
	"outil" text,
	"objet" text,
	"reference" text,
	"tokens_entree" integer,
	"tokens_sortie" integer,
	"tokens_cache" integer,
	"horodatage" timestamp with time zone NOT NULL,
	"recu_le" timestamp with time zone DEFAULT now() NOT NULL,
	"kid" text NOT NULL,
	"suspect" text
);
--> statement-breakpoint
CREATE TABLE "journal_connexion" (
	"id" serial PRIMARY KEY NOT NULL,
	"quand" timestamp with time zone DEFAULT now() NOT NULL,
	"evenement" text NOT NULL,
	"ip" text,
	"navigateur" text
);
--> statement-breakpoint
CREATE TABLE "nonce" (
	"kid" text NOT NULL,
	"nonce" uuid NOT NULL,
	"recu_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "nonce_kid_nonce_pk" PRIMARY KEY("kid","nonce")
);
--> statement-breakpoint
CREATE TABLE "notification" (
	"id" serial PRIMARY KEY NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"texte" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "relais" (
	"kid" text PRIMARY KEY NOT NULL,
	"dernier_seq" integer DEFAULT 0 NOT NULL,
	"dernier_battement" timestamp with time zone,
	"muet_signale" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "session_agent" (
	"session" uuid PRIMARY KEY NOT NULL,
	"agent" text NOT NULL,
	"kid" text NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"tache_ouverte" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "two_factor" (
	"id" text PRIMARY KEY NOT NULL,
	"secret" text NOT NULL,
	"backup_codes" text NOT NULL,
	"user_id" text NOT NULL,
	"verified" boolean DEFAULT true,
	"failed_verification_count" integer DEFAULT 0,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"two_factor_enabled" boolean DEFAULT false,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "validation" (
	"id" uuid PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"projet" text,
	"agent" text NOT NULL,
	"objet" text,
	"demandee_le" timestamp with time zone NOT NULL,
	"statut" text DEFAULT 'attente' NOT NULL,
	"resolue_le" timestamp with time zone,
	"resolue_par" text
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verrou" (
	"cle" text PRIMARY KEY NOT NULL,
	"echecs" integer DEFAULT 0 NOT NULL,
	"debut_fenetre" timestamp with time zone NOT NULL,
	"niveau" integer DEFAULT 0 NOT NULL,
	"bloque_jusqua" timestamp with time zone,
	"dernier_blocage" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "two_factor" ADD CONSTRAINT "two_factor_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "anomalie_quand_idx" ON "anomalie" USING btree ("quand");--> statement-breakpoint
CREATE INDEX "anomalie_vu_idx" ON "anomalie" USING btree ("vu_le");--> statement-breakpoint
CREATE INDEX "evenement_recu_idx" ON "evenement" USING btree ("recu_le");--> statement-breakpoint
CREATE INDEX "evenement_agent_idx" ON "evenement" USING btree ("agent","recu_le");--> statement-breakpoint
CREATE INDEX "evenement_projet_idx" ON "evenement" USING btree ("projet","recu_le");--> statement-breakpoint
CREATE INDEX "evenement_session_idx" ON "evenement" USING btree ("session","recu_le");--> statement-breakpoint
CREATE INDEX "evenement_kid_type_idx" ON "evenement" USING btree ("kid","type","recu_le");--> statement-breakpoint
CREATE INDEX "journal_quand_idx" ON "journal_connexion" USING btree ("quand");--> statement-breakpoint
CREATE INDEX "nonce_recu_idx" ON "nonce" USING btree ("recu_le");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_agent_kid_idx" ON "session_agent" USING btree ("kid","cree_le");--> statement-breakpoint
CREATE INDEX "two_factor_user_idx" ON "two_factor" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "two_factor_secret_idx" ON "two_factor" USING btree ("secret");--> statement-breakpoint
CREATE UNIQUE INDEX "validation_attente_unique" ON "validation" USING btree ("reference") WHERE statut = 'attente';--> statement-breakpoint
CREATE INDEX "validation_statut_idx" ON "validation" USING btree ("statut","demandee_le");