-- Additive, safe to execute again. No existing business tables are changed.
CREATE TABLE IF NOT EXISTS WebsiteContent (
  page VARCHAR(40) NOT NULL,
  revision INT NOT NULL DEFAULT 0,
  draftJson LONGTEXT NOT NULL,
  publishedJson LONGTEXT NOT NULL,
  updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  publishedAt DATETIME(3) NULL,
  PRIMARY KEY (page)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
