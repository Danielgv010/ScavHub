CREATE TABLE "place_mark" (
	"user_id" text NOT NULL,
	"code" text NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "place_mark_user_id_code_pk" PRIMARY KEY("user_id","code")
);
--> statement-breakpoint
ALTER TABLE "place_mark" ADD CONSTRAINT "place_mark_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;