CREATE TABLE "availability" (
	"trip_id" text NOT NULL,
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	CONSTRAINT "availability_trip_id_user_id_day_pk" PRIMARY KEY("trip_id","user_id","day")
);
--> statement-breakpoint
CREATE TABLE "date_vote" (
	"trip_id" text NOT NULL,
	"user_id" text NOT NULL,
	"start" date NOT NULL,
	"value" integer NOT NULL,
	CONSTRAINT "date_vote_trip_id_user_id_start_pk" PRIMARY KEY("trip_id","user_id","start")
);
--> statement-breakpoint
ALTER TABLE "trip" ADD COLUMN "duration" integer;--> statement-breakpoint
ALTER TABLE "trip" ADD COLUMN "locked_start" date;--> statement-breakpoint
ALTER TABLE "availability" ADD CONSTRAINT "availability_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "availability" ADD CONSTRAINT "availability_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "date_vote" ADD CONSTRAINT "date_vote_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "date_vote" ADD CONSTRAINT "date_vote_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;