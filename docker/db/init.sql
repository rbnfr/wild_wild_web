-- Separate database for PHPUnit; tests drop every table in it.
CREATE DATABASE IF NOT EXISTS pets_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
