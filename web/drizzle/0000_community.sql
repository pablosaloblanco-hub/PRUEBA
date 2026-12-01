CREATE TABLE `community_finds` (
  `id` text PRIMARY KEY NOT NULL,
  `author_key` text NOT NULL,
  `kind` text NOT NULL CHECK (`kind` IN ('find', 'correction')),
  `title` text NOT NULL,
  `region` text NOT NULL,
  `body` text NOT NULL,
  `reference_id` text,
  `x` integer,
  `y` integer,
  `image_type` text,
  `spoiler` integer NOT NULL DEFAULT 0,
  `status` text NOT NULL DEFAULT 'pending' CHECK (`status` IN ('pending', 'published', 'archived')),
  `created_at` integer NOT NULL,
  `reviewed_at` integer
);
--> statement-breakpoint
CREATE INDEX `community_author_recent` ON `community_finds` (`author_key`, `created_at`);
--> statement-breakpoint
CREATE INDEX `community_status_recent` ON `community_finds` (`status`, `created_at`);
