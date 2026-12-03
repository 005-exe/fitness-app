-- Schedule tables for workout program
-- Run this migration to create program_days and program_exercises tables

CREATE TABLE IF NOT EXISTS `program_days` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `day_of_week` TINYINT NOT NULL CHECK (`day_of_week` BETWEEN 1 AND 7),
  `label` VARCHAR(10) NOT NULL,
  `full_label` VARCHAR(20) NOT NULL,
  `focus` VARCHAR(50) NOT NULL,
  `is_rest_day` BOOLEAN NOT NULL DEFAULT FALSE,
  `color` VARCHAR(7) NOT NULL,
  `is_custom` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_day` (`user_id`, `day_of_week`),
  INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `program_exercises` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `program_day_id` INT NOT NULL,
  `exercise_id` INT NOT NULL,
  `sets` INT NOT NULL,
  `reps` INT NOT NULL,
  `reps_display` VARCHAR(20) NULL,
  `order_index` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_program_day_id` (`program_day_id`),
  INDEX `idx_exercise_id` (`exercise_id`),
  FOREIGN KEY (`program_day_id`) REFERENCES `program_days`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;