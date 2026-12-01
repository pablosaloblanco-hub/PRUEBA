ALTER TABLE community_finds ADD COLUMN terms_version text;
--> statement-breakpoint
CREATE TABLE community_reports (
  find_id text NOT NULL REFERENCES community_finds(id) ON DELETE CASCADE,
  reporter_key text NOT NULL,
  scope text NOT NULL CHECK (scope IN ('content', 'author')),
  reason text NOT NULL CHECK (reason IN ('inappropriate', 'privacy', 'rights', 'spam')),
  created_at integer NOT NULL,
  closed_at integer,
  PRIMARY KEY (find_id, reporter_key, scope)
);
--> statement-breakpoint
CREATE INDEX community_reporter_recent ON community_reports (reporter_key, created_at);
--> statement-breakpoint
CREATE INDEX community_report_open ON community_reports (closed_at, find_id);
