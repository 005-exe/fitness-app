-- ============================================
-- FITNESS APP DATABASE SCHEMA
-- MySQL 8.0+
-- ============================================

DROP DATABASE IF EXISTS `fitness_app`;
CREATE DATABASE `fitness_app` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `fitness_app`;

-- ============================================
-- USERS (simplified - no auth for now, user_id = 1)
-- ============================================
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- FOODS (seeded reference data - 50 items)
-- ============================================
CREATE TABLE `foods` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `calories_per_100g` DECIMAL(7,2) NOT NULL,
  `protein_per_100g` DECIMAL(7,2) NOT NULL,
  `carbs_per_100g` DECIMAL(7,2) NOT NULL,
  `fat_per_100g` DECIMAL(7,2) NOT NULL,
  `category` VARCHAR(50) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_foods_category` (`category`),
  KEY `idx_foods_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- FOOD_LOGS (user's daily food entries)
-- ============================================
CREATE TABLE `food_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `food_id` INT UNSIGNED NOT NULL,
  `quantity_grams` DECIMAL(7,2) NOT NULL,
  `meal_type` ENUM('breakfast','lunch','dinner','snack') NOT NULL,
  `logged_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_food_logs_user_date` (`user_id`, `logged_date`),
  KEY `idx_food_logs_food` (`food_id`),
  CONSTRAINT `fk_food_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_food_logs_food` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- GOALS (daily calorie/macro targets per user)
-- ============================================
CREATE TABLE `goals` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `calories` INT UNSIGNED NOT NULL DEFAULT 2000,
  `protein` INT UNSIGNED NOT NULL DEFAULT 150,
  `carbs` INT UNSIGNED NOT NULL DEFAULT 200,
  `fat` INT UNSIGNED NOT NULL DEFAULT 70,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_goals_user` (`user_id`),
  CONSTRAINT `fk_goals_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- RECIPES (user-created + seeded)
-- ============================================
CREATE TABLE `recipes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `servings` INT UNSIGNED NOT NULL DEFAULT 1,
  `instructions` TEXT NOT NULL,
  `created_by` INT UNSIGNED NOT NULL DEFAULT 0, -- 0 = system/seeded
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_recipes_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- RECIPE_INGREDIENTS (links recipes to foods with quantities)
-- ============================================
CREATE TABLE `recipe_ingredients` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `recipe_id` INT UNSIGNED NOT NULL,
  `food_id` INT UNSIGNED NOT NULL,
  `quantity_grams` DECIMAL(7,2) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_recipe_ingredients_recipe` (`recipe_id`),
  KEY `idx_recipe_ingredients_food` (`food_id`),
  CONSTRAINT `fk_recipe_ingredients_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_recipe_ingredients_food` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SAVED_RECIPES (user saves other users' recipes)
-- ============================================
CREATE TABLE `saved_recipes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `recipe_id` INT UNSIGNED NOT NULL,
  `saved_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_saved_recipes_user_recipe` (`user_id`, `recipe_id`),
  KEY `idx_saved_recipes_recipe` (`recipe_id`),
  CONSTRAINT `fk_saved_recipes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_saved_recipes_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- EXERCISES (seeded reference data - ~20 items)
-- ============================================
CREATE TABLE `exercises` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `muscle_group` VARCHAR(50) DEFAULT NULL,
  `equipment` VARCHAR(50) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_exercises_muscle_group` (`muscle_group`),
  KEY `idx_exercises_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- WORKOUTS (user's workout sessions)
-- ============================================
CREATE TABLE `workouts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(150) DEFAULT NULL,
  `date` DATE NOT NULL,
  `duration_minutes` INT UNSIGNED DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_workouts_user_date` (`user_id`, `date`),
  CONSTRAINT `fk_workouts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- WORKOUT_EXERCISES (exercises within a workout)
-- ============================================
CREATE TABLE `workout_exercises` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `workout_id` INT UNSIGNED NOT NULL,
  `exercise_id` INT UNSIGNED NOT NULL,
  `order_index` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_workout_exercises_workout` (`workout_id`),
  KEY `idx_workout_exercises_exercise` (`exercise_id`),
  CONSTRAINT `fk_workout_exercises_workout` FOREIGN KEY (`workout_id`) REFERENCES `workouts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_workout_exercises_exercise` FOREIGN KEY (`exercise_id`) REFERENCES `exercises` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- WORKOUT_SETS (sets within a workout exercise)
-- ============================================
CREATE TABLE `workout_sets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `workout_exercise_id` INT UNSIGNED NOT NULL,
  `set_number` INT UNSIGNED NOT NULL,
  `reps` INT UNSIGNED NOT NULL,
  `weight_kg` DECIMAL(6,2) NOT NULL DEFAULT 0, -- 0 = bodyweight
  `is_completed` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_workout_sets_workout_exercise` (`workout_exercise_id`),
  CONSTRAINT `fk_workout_sets_workout_exercise` FOREIGN KEY (`workout_exercise_id`) REFERENCES `workout_exercises` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- REST_DAYS (user-marked rest days - don't break streak)
-- ============================================
CREATE TABLE `rest_days` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rest_days_user_date` (`user_id`, `date`),
  CONSTRAINT `fk_rest_days_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- INSERT DEFAULT USER (id = 1)
-- ============================================
INSERT INTO `users` (`id`, `email`, `name`) VALUES (1, 'demo@fitness.app', 'Demo User')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- ============================================
-- INSERT DEFAULT GOALS FOR USER 1
-- ============================================
INSERT INTO `goals` (`user_id`, `calories`, `protein`, `carbs`, `fat`) VALUES (1, 2000, 150, 200, 70)
ON DUPLICATE KEY UPDATE
  `calories` = VALUES(`calories`),
  `protein` = VALUES(`protein`),
  `carbs` = VALUES(`carbs`),
  `fat` = VALUES(`fat`);