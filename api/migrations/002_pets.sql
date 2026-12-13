-- One virtual pet per account. Stats are stored as of stats_at and worked
-- out lazily from the elapsed time on every read (see lib/pet.php).
CREATE TABLE IF NOT EXISTS pets (
  user_id INT UNSIGNED NOT NULL PRIMARY KEY,
  species ENUM('dog', 'cat') NOT NULL,
  breed VARCHAR(32) NOT NULL,
  name VARCHAR(24) NOT NULL,
  born_at INT UNSIGNED NOT NULL,
  adult_at INT UNSIGNED NULL,
  satiety DOUBLE NOT NULL,
  happiness DOUBLE NOT NULL,
  energy DOUBLE NOT NULL,
  stats_at INT UNSIGNED NOT NULL,
  growth DOUBLE NOT NULL DEFAULT 0,
  growth_day INT UNSIGNED NOT NULL DEFAULT 0,
  growth_today DOUBLE NOT NULL DEFAULT 0,
  accessories VARCHAR(255) NOT NULL DEFAULT '[]',
  walk_hidden TINYINT(1) NOT NULL DEFAULT 0,
  fed_at INT UNSIGNED NULL,
  played_at INT UNSIGNED NULL,
  petted_at INT UNSIGNED NULL,
  rested_at INT UNSIGNED NULL,
  CONSTRAINT pets_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
