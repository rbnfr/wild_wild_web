-- Up to two pets per account. Each pet gets its own id, and slot (1 or 2)
-- with the unique key keeps a third from slipping in when two adoptions race.
-- The foreign key needs an index on user_id while the primary key changes,
-- so it is dropped first and added back on the new unique key.
ALTER TABLE pets DROP FOREIGN KEY pets_user_fk;
ALTER TABLE pets
  DROP PRIMARY KEY,
  ADD COLUMN id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY FIRST,
  ADD COLUMN slot TINYINT UNSIGNED NOT NULL DEFAULT 1 AFTER user_id,
  ADD UNIQUE KEY pets_user_slot (user_id, slot);
ALTER TABLE pets
  ADD CONSTRAINT pets_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;
