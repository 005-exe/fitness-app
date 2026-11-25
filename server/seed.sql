-- ============================================
-- FITNESS APP SEED DATA
-- Run after schema.sql
-- ============================================

USE `fitness_app`;

-- ============================================
-- FOODS (43 items)
-- Per 100g values
-- ============================================
INSERT INTO `foods` (`name`, `calories_per_100g`, `protein_per_100g`, `carbs_per_100g`, `fat_per_100g`, `category`) VALUES
-- PROTEIN SOURCES
('Chicken Breast (raw)', 165, 31, 0, 3.6, 'meat'),
('Chicken Thigh (raw)', 209, 26, 0, 10.9, 'meat'),
('Ground Beef 90/10 (raw)', 176, 26, 0, 8, 'meat'),
('Ground Turkey (raw)', 149, 22, 0, 7, 'meat'),
('Salmon (raw)', 208, 25, 0, 12, 'fish'),
('Canned Tuna in Water', 86, 19, 0, 1, 'fish'),
('Eggs (whole)', 155, 13, 1.1, 11, 'dairy'),
('Egg Whites', 52, 11, 0.7, 0.2, 'dairy'),
('Greek Yogurt 0% Fat', 59, 10, 3.6, 0.4, 'dairy'),
('Greek Yogurt 2% Fat', 84, 8, 4.7, 2.3, 'dairy'),
('Cottage Cheese 1%', 72, 12, 2.7, 1, 'dairy'),
('Whey Protein Powder', 380, 80, 8, 3, 'supplement'),

-- CARB SOURCES
('White Rice (cooked)', 130, 2.7, 28, 0.3, 'grain'),
('Brown Rice (cooked)', 111, 2.6, 23, 0.9, 'grain'),
('Oats (dry)', 389, 16.9, 66, 6.9, 'grain'),
('Quinoa (cooked)', 120, 4.4, 22, 1.9, 'grain'),
('Sweet Potato (baked)', 86, 1.6, 20, 0.1, 'vegetable'),
('Potato (baked)', 93, 2.5, 21, 0.1, 'vegetable'),
('Pasta (cooked)', 131, 5, 25, 1.1, 'grain'),
('Whole Wheat Bread', 247, 13, 41, 4.2, 'grain'),
('White Bread', 265, 9, 49, 3.2, 'grain'),
('Banana', 89, 1.1, 23, 0.3, 'fruit'),
('Apple', 52, 0.3, 14, 0.2, 'fruit'),
('Blueberries', 57, 0.7, 14, 0.3, 'fruit'),
('Strawberries', 32, 0.7, 7.7, 0.3, 'fruit'),

-- FAT SOURCES
('Avocado', 160, 2, 9, 15, 'fruit'),
('Almonds', 579, 21, 22, 50, 'nut'),
('Peanut Butter', 588, 25, 20, 50, 'nut'),
('Olive Oil', 884, 0, 0, 100, 'oil'),
('Butter', 717, 0.9, 0.1, 81, 'dairy'),
('Cheddar Cheese', 403, 25, 1.3, 33, 'dairy'),
('Mozzarella Cheese', 280, 28, 3.1, 17, 'dairy'),

-- VEGETABLES
('Broccoli (raw)', 34, 2.8, 7, 0.4, 'vegetable'),
('Spinach (raw)', 23, 2.9, 3.6, 0.4, 'vegetable'),
('Bell Pepper', 31, 1, 6, 0.3, 'vegetable'),
('Carrots (raw)', 41, 0.9, 10, 0.2, 'vegetable'),
('Cucumber', 15, 0.7, 3.6, 0.1, 'vegetable'),
('Tomato', 18, 0.9, 3.9, 0.2, 'vegetable'),
('Lettuce (romaine)', 17, 1.2, 3.3, 0.3, 'vegetable'),
('Zucchini', 17, 1.2, 3.1, 0.3, 'vegetable'),

-- LEGUMES
('Black Beans (cooked)', 132, 8.9, 24, 0.5, 'legume'),
('Chickpeas (cooked)', 164, 8.9, 27, 2.6, 'legume'),
('Lentils (cooked)', 116, 9, 20, 0.4, 'legume');

-- ============================================
-- EXERCISES (34 items)
-- ============================================
INSERT INTO `exercises` (`name`, `muscle_group`, `equipment`) VALUES
-- CHEST
('Bench Press (Barbell)', 'chest', 'barbell'),
('Incline Dumbbell Press', 'chest', 'dumbbell'),
('Push-Ups', 'chest', 'bodyweight'),
('Chest Fly (Dumbbell)', 'chest', 'dumbbell'),
('Dips (Chest Focus)', 'chest', 'bodyweight'),
('Dumbbell Floor Press', 'chest', 'dumbbell'),

-- BACK
('Pull-Ups', 'back', 'bodyweight'),
('Lat Pulldown', 'back', 'machine'),
('Barbell Row', 'back', 'barbell'),
('Single-Arm Dumbbell Row', 'back', 'dumbbell'),
('Dumbbell Rows', 'back', 'dumbbell'),
('Seated Cable Row', 'back', 'cable'),

-- LEGS
('Back Squat (Barbell)', 'legs', 'barbell'),
('Romanian Deadlift', 'legs', 'barbell'),
('Dumbbell Romanian Deadlifts', 'legs', 'dumbbell'),
('Leg Press', 'legs', 'machine'),
('Walking Lunges', 'legs', 'dumbbell'),
('Leg Curls (Machine)', 'legs', 'machine'),
('Goblet Squats', 'legs', 'dumbbell'),
('Bulgarian Split Squats', 'legs', 'dumbbell'),
('Single-Leg Calf Raises', 'legs', 'dumbbell'),

-- SHOULDERS
('Overhead Press (Barbell)', 'shoulders', 'barbell'),
('Overhead Dumbbell Press', 'shoulders', 'dumbbell'),
('Lateral Raises (Dumbbell)', 'shoulders', 'dumbbell'),
('Face Pulls', 'shoulders', 'cable'),
('Rear Delt Raises', 'shoulders', 'dumbbell'),

-- ARMS
('Bicep Curls (Dumbbell)', 'arms', 'dumbbell'),
('Dumbbell Curls', 'arms', 'dumbbell'),
('Tricep Pushdowns', 'arms', 'cable'),
('Overhead Triceps Extension', 'arms', 'dumbbell'),
('Hammer Curls', 'arms', 'dumbbell'),

-- CORE
('Plank', 'core', 'bodyweight'),
('Hanging Leg Raises', 'core', 'bodyweight'),
('Russian Twists', 'core', 'bodyweight');

-- ============================================
-- RECIPES (10 seeded recipes)
-- ============================================

-- Recipe 1: Chicken Rice Bowl
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(1, 'Chicken Rice Bowl', 'High-protein meal prep classic', 4,
'1. Cook rice according to package instructions\n2. Season chicken with salt, pepper, garlic powder\n3. Pan-sear chicken 6-7 min per side until 165°F internal\n4. Slice chicken and serve over rice with steamed broccoli\n5. Drizzle with olive oil or sauce of choice', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(1, (SELECT id FROM foods WHERE name = 'Chicken Breast (raw)'), 500),
(1, (SELECT id FROM foods WHERE name = 'White Rice (cooked)'), 600),
(1, (SELECT id FROM foods WHERE name = 'Broccoli (raw)'), 400),
(1, (SELECT id FROM foods WHERE name = 'Olive Oil'), 30);

-- Recipe 2: Greek Yogurt Parfait
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(2, 'Greek Yogurt Parfait', 'Quick high-protein breakfast', 1,
'1. Layer Greek yogurt in a bowl\n2. Top with oats, berries, and almonds\n3. Drizzle with honey if desired', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(2, (SELECT id FROM foods WHERE name = 'Greek Yogurt 0% Fat'), 200),
(2, (SELECT id FROM foods WHERE name = 'Oats (dry)'), 40),
(2, (SELECT id FROM foods WHERE name = 'Blueberries'), 100),
(2, (SELECT id FROM foods WHERE name = 'Almonds'), 15);

-- Recipe 3: Salmon Sweet Potato
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(3, 'Salmon & Sweet Potato', 'Omega-3 rich dinner', 2,
'1. Preheat oven to 400°F\n2. Cube sweet potato, toss with half the olive oil, roast 20 min\n3. Season salmon, add to pan, roast 12-15 min\n4. Serve with side salad', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(3, (SELECT id FROM foods WHERE name = 'Salmon (raw)'), 300),
(3, (SELECT id FROM foods WHERE name = 'Sweet Potato (baked)'), 300),
(3, (SELECT id FROM foods WHERE name = 'Olive Oil'), 20),
(3, (SELECT id FROM foods WHERE name = 'Spinach (raw)'), 100);

-- Recipe 4: Turkey Oatmeal
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(4, 'Turkey Oatmeal Bowl', 'Savory high-protein oats', 1,
'1. Cook oats in water\n2. Brown ground turkey with spices\n3. Mix turkey into oats, top with egg whites\n4. Add veggies if desired', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(4, (SELECT id FROM foods WHERE name = 'Ground Turkey (raw)'), 150),
(4, (SELECT id FROM foods WHERE name = 'Oats (dry)'), 60),
(4, (SELECT id FROM foods WHERE name = 'Egg Whites'), 100),
(4, (SELECT id FROM foods WHERE name = 'Bell Pepper'), 50);

-- Recipe 5: Tuna Salad
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(5, 'Tuna Salad', 'No-cook high-protein lunch', 2,
'1. Drain tuna\n2. Mix with Greek yogurt (instead of mayo), diced veggies\n3. Season with salt, pepper, lemon juice\n4. Serve on bread or lettuce wraps', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(5, (SELECT id FROM foods WHERE name = 'Canned Tuna in Water'), 200),
(5, (SELECT id FROM foods WHERE name = 'Greek Yogurt 0% Fat'), 100),
(5, (SELECT id FROM foods WHERE name = 'Bell Pepper'), 50),
(5, (SELECT id FROM foods WHERE name = 'Cucumber'), 50),
(5, (SELECT id FROM foods WHERE name = 'Olive Oil'), 10);

-- Recipe 6: Egg White Scramble
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(6, 'Egg White Veggie Scramble', 'Low-fat high-protein breakfast', 1,
'1. Sauté spinach and bell pepper\n2. Pour in egg whites, scramble\n3. Top with hot sauce', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(6, (SELECT id FROM foods WHERE name = 'Egg Whites'), 150),
(6, (SELECT id FROM foods WHERE name = 'Spinach (raw)'), 50),
(6, (SELECT id FROM foods WHERE name = 'Bell Pepper'), 50),
(6, (SELECT id FROM foods WHERE name = 'Olive Oil'), 5);

-- Recipe 7: Beef & Rice
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(7, 'Ground Beef & Rice', 'Simple muscle-building meal', 3,
'1. Cook rice\n2. Brown ground beef, drain excess fat\n3. Mix with rice, add frozen peas/carrots if desired\n4. Season with soy sauce, garlic', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(7, (SELECT id FROM foods WHERE name = 'Ground Beef 90/10 (raw)'), 400),
(7, (SELECT id FROM foods WHERE name = 'White Rice (cooked)'), 500),
(7, (SELECT id FROM foods WHERE name = 'Olive Oil'), 20);

-- Recipe 8: Protein Overnight Oats
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(8, 'Protein Overnight Oats', 'Prep night before, grab in morning', 1,
'1. Mix oats, protein powder, Greek yogurt, almond milk\n2. Refrigerate overnight\n3. Top with berries and almonds in morning', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(8, (SELECT id FROM foods WHERE name = 'Oats (dry)'), 50),
(8, (SELECT id FROM foods WHERE name = 'Whey Protein Powder'), 30),
(8, (SELECT id FROM foods WHERE name = 'Greek Yogurt 0% Fat'), 100),
(8, (SELECT id FROM foods WHERE name = 'Blueberries'), 50),
(8, (SELECT id FROM foods WHERE name = 'Almonds'), 10);

-- Recipe 9: Chicken Stir Fry
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(9, 'Chicken Stir Fry', 'Quick veggie-packed dinner', 2,
'1. Slice chicken, stir-fry until cooked\n2. Add vegetables, stir-fry 3-4 min\n3. Add soy sauce, garlic, ginger\n4. Serve over rice', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(9, (SELECT id FROM foods WHERE name = 'Chicken Breast (raw)'), 300),
(9, (SELECT id FROM foods WHERE name = 'Broccoli (raw)'), 200),
(9, (SELECT id FROM foods WHERE name = 'Bell Pepper'), 100),
(9, (SELECT id FROM foods WHERE name = 'Carrots (raw)'), 100),
(9, (SELECT id FROM foods WHERE name = 'White Rice (cooked)'), 300),
(9, (SELECT id FROM foods WHERE name = 'Olive Oil'), 15);

-- Recipe 10: Lentil Soup
INSERT INTO `recipes` (`id`, `name`, `description`, `servings`, `instructions`, `created_by`) VALUES
(10, 'Lentil Soup', 'Plant-based protein & fiber', 4,
'1. Sauté onion, carrot, celery in olive oil\n2. Add lentils, broth, spices\n3. Simmer 25-30 min until lentils tender\n4. Blend half for creaminess if desired', 0);

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(10, (SELECT id FROM foods WHERE name = 'Lentils (cooked)'), 200),
(10, (SELECT id FROM foods WHERE name = 'Carrots (raw)'), 100),
(10, (SELECT id FROM foods WHERE name = 'Olive Oil'), 20),
(10, (SELECT id FROM foods WHERE name = 'Broccoli (raw)'), 100);