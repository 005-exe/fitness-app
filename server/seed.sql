-- ============================================
-- FITNESS APP SEED DATA
-- Run after schema.sql
-- ============================================

USE `fitness_app`;

-- ============================================
-- FOODS (25 items - Verified from phfooddb.md)
-- Per 100g edible portion, USDA SR Legacy
-- ============================================
INSERT INTO `foods` (`name`, `calories_per_100g`, `protein_per_100g`, `carbs_per_100g`, `fat_per_100g`, `category`) VALUES
-- PROTEIN SOURCES (9 items)
('Pork kasim / shoulder (raw)', 236, 17.50, 0.00, 18.00, 'meat'), -- USDA SR Legacy 167843 (167845 also listed for same values)
('Pork belly / liempo (raw)', 518, 9.30, 0.00, 53.00, 'meat'), -- USDA SR Legacy 167812
('Chicken breast (raw)', 120, 22.50, 0.00, 2.62, 'meat'), -- USDA SR Legacy 171077
('Chicken thigh (raw)', 121, 19.70, 0.00, 4.10, 'meat'), -- USDA SR Legacy 172385
('Chicken drumstick (raw)', 116, 19.40, 0.00, 3.70, 'meat'), -- USDA SR Legacy 172377
('Bangus / milkfish (raw)', 148, 20.53, 0.00, 6.73, 'fish'), -- USDA SR Legacy 173675
('Tilapia (raw)', 96, 20.08, 0.00, 1.70, 'fish'), -- USDA SR Legacy 175176
('Shrimp / hipon (raw)', 85, 20.00, 0.00, 0.50, 'fish'), -- USDA SR Legacy 175179
('Whole egg (raw)', 143, 12.56, 0.72, 9.51, 'dairy'), -- USDA SR Legacy 171287

-- VEGETABLES (9 items)
('Sitaw / yardlong beans (raw)', 47, 2.80, 8.35, 0.40, 'vegetable'), -- USDA SR Legacy 170070
('Talong / eggplant (raw)', 25, 0.98, 5.88, 0.18, 'vegetable'), -- USDA SR Legacy 169228
('Ampalaya / bitter gourd (raw)', 17, 1.00, 3.70, 0.17, 'vegetable'), -- USDA SR Legacy 168393
('Kalabasa / squash (raw)', 34, 0.95, 8.59, 0.13, 'vegetable'), -- USDA SR Legacy 169297
('Sayote / chayote (raw)', 19, 0.82, 4.51, 0.13, 'vegetable'), -- USDA SR Legacy 169990
('Kamatis / tomato (raw)', 18, 0.88, 3.89, 0.20, 'vegetable'), -- USDA SR Legacy 170457
('Sibuyas / onion (raw)', 40, 1.10, 9.34, 0.10, 'vegetable'), -- USDA SR Legacy 170000
('Bawang / garlic (raw)', 149, 6.36, 33.06, 0.50, 'vegetable'), -- USDA SR Legacy 169230
('Luya / ginger (raw)', 80, 1.82, 17.77, 0.75, 'vegetable'), -- USDA SR Legacy 169231

-- CARBS, COCONUT & COOKING STAPLES (7 items)
('White rice, cooked / sinaing', 130, 2.38, 28.59, 0.21, 'grain'), -- USDA SR Legacy 168930
('White rice, raw', 365, 7.13, 79.95, 0.66, 'grain'), -- USDA SR Legacy 169756
('Kamote / sweet potato (raw)', 86, 1.57, 20.12, 0.05, 'vegetable'), -- USDA SR Legacy 168482
('Cooking oil (coconut oil)', 892, 0.00, 0.00, 99.06, 'oil'), -- USDA SR Legacy 171412
('Soy sauce / toyo', 53, 8.14, 4.93, 0.57, 'condiment'), -- USDA SR Legacy 174277
('Fish sauce / patis', 35, 5.06, 3.64, 0.01, 'condiment'), -- USDA SR Legacy 174535
('Vinegar / suka', 18, 0.00, 0.04, 0.00, 'condiment'); -- USDA SR Legacy 173469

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
-- SUPPLEMENTAL FOODS (needed by the 5 recipes below)
-- Per 100g edible portion. Values are USDA SR Legacy / PhilFCT-style
-- approximations; items marked (est.) are estimates, not exact lookups.
-- ============================================
INSERT INTO `foods` (`name`, `calories_per_100g`, `protein_per_100g`, `carbs_per_100g`, `fat_per_100g`, `category`) VALUES
('Bihon / rice vermicelli (dry)', 364, 3.44, 80.20, 0.56, 'grain'),
('Squid / pusit (raw)', 92, 15.58, 3.08, 1.38, 'fish'),
('Bay leaf / laurel (dried)', 313, 7.61, 74.97, 8.36, 'spice'),
('Black pepper (ground)', 251, 10.39, 63.95, 3.26, 'spice'),
('Cabbage / repolyo (raw)', 25, 1.28, 5.80, 0.10, 'vegetable'),
('Carrot (raw)', 41, 0.93, 9.58, 0.24, 'vegetable'),
('Green beans (raw)', 31, 1.83, 6.97, 0.22, 'vegetable'),
('Banana blossom / puso ng saging (raw) (est.)', 51, 1.60, 9.90, 0.60, 'vegetable'),
('Pork chicharon (pork rinds)', 544, 61.30, 0.00, 31.30, 'meat'),
('Annatto powder / atsuete (est.)', 282, 14.14, 53.99, 12.89, 'spice'),
('Glutinous rice flour / malagkit', 366, 5.95, 80.13, 1.42, 'grain'),
('Mung beans / monggo (dry, split)', 347, 23.86, 62.62, 1.15, 'legume'),
('White sugar', 387, 0.00, 99.98, 0.00, 'condiment'),
('Salt', 0, 0.00, 0.00, 0.00, 'condiment'),
('Coconut milk / gata', 230, 2.29, 5.54, 23.84, 'coconut'),
('Butter', 717, 0.85, 0.06, 81.11, 'dairy'),
('Sesame seeds', 573, 17.73, 23.45, 49.67, 'seed'),
('Dried salted cod / bacalao', 290, 62.82, 0.00, 2.37, 'fish'),
('Chickpeas / garbanzos (canned, drained)', 139, 7.05, 22.50, 2.77, 'legume'),
('Potato (raw)', 77, 2.05, 17.49, 0.09, 'vegetable'),
('Paprika', 282, 14.14, 53.99, 12.89, 'spice'),
('Tomato paste', 82, 4.32, 18.91, 0.47, 'condiment'),
('Ground pork, lean (raw)', 121, 21.40, 0.00, 4.00, 'meat'),
('Breadcrumbs (dry)', 395, 13.40, 72.00, 5.30, 'grain'),
('Misua / wheat vermicelli (dry) (est.)', 358, 11.00, 74.00, 1.50, 'grain'),
('Patola / sponge gourd (raw)', 20, 1.20, 4.35, 0.20, 'vegetable');

-- ============================================
-- RECIPES (5 Calabarzon / Cavite-associated dishes)
-- Source: cross_checked_calabarzon_cavite_dishes.md
-- Water / broth and optional garnishes (spring onion, parsley) have no
-- food row; they appear in the instructions only.
-- Quantities are in grams (volumes converted by approximate density).
-- Stated per-serving macros from the .md are kept in the description.
-- ============================================

-- --------------------------------------------
-- 1. Pancit de Choca (Pancit Pusit)
-- --------------------------------------------
INSERT INTO `recipes` (`name`, `description`, `servings`, `instructions`) VALUES
('Pancit de Choca (Pancit Pusit)',
 'Cavite City squid-ink rice noodles sauteed with garlic, onion, soy sauce and vinegar. Per serving (audit): 450 kcal | 76 g carbs | 23 g protein | 6 g fat.',
 6,
 '1. Soak the bihon in warm water until pliable but not mushy. Drain well.
2. Clean the squid. Slice the bodies into rings and chop the tentacles, keeping the ink sacs intact.
3. Heat the oil in a large pan. Saute the garlic and onion until fragrant and softened.
4. Add the squid, soy sauce, and squid ink. Simmer briefly, about 3-5 minutes, until the squid is just cooked.
5. Lift out the squid and set it aside so it does not become rubbery.
6. Add the vinegar, water (1 1/2 cups / 360 ml, plus more as needed), and bay leaves to the pan and bring to a simmer.
7. Add the drained bihon and toss until the noodles absorb most of the liquid and become tender. Add splashes of water if needed.
8. Return the squid to the pan and toss gently. Season with black pepper and serve immediately.');
SET @recipe_id = LAST_INSERT_ID();

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bihon / rice vermicelli (dry)' LIMIT 1), 500.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Squid / pusit (raw)' LIMIT 1), 600.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Sibuyas / onion (raw)' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bawang / garlic (raw)' LIMIT 1), 15.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Soy sauce / toyo' LIMIT 1), 130.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Vinegar / suka' LIMIT 1), 60.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Cooking oil (coconut oil)' LIMIT 1), 28.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bay leaf / laurel (dried)' LIMIT 1), 1.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Black pepper (ground)' LIMIT 1), 1.00);

-- --------------------------------------------
-- 2. Pancit Puso
-- --------------------------------------------
INSERT INTO `recipes` (`name`, `description`, `servings`, `instructions`) VALUES
('Pancit Puso',
 'Cavite annatto-tinted bihon with pork, shrimp, vegetables, banana blossom and chicharon topping. Per serving (audit): 440 kcal | 55 g carbs | 21 g protein | 16 g fat.',
 6,
 '1. Boil the diced pork in water until tender. Reserve about 3 cups of the cooking broth.
2. Place the sliced banana blossom in a small pot with water and vinegar. Simmer until tender, then drain.
3. Soak the bihon in water until pliable; drain.
4. Heat oil in a wok and saute the garlic and onion.
5. Add the pork and shrimp; cook until the shrimp turns pink.
6. Add the carrot, green beans, and cabbage, and stir-fry briefly.
7. Pour in the reserved pork broth. Season with fish sauce and black pepper, then stir in the annatto mixture (1/2 tsp annatto powder dissolved in 2 tbsp water).
8. Add the bihon and toss over medium-low heat until the noodles are cooked and the liquid is absorbed.
9. Fold in the cooked banana blossom.
10. Top with crushed chicharon and chopped spring onion (optional). Serve hot.');
SET @recipe_id = LAST_INSERT_ID();

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bihon / rice vermicelli (dry)' LIMIT 1), 250.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Pork kasim / shoulder (raw)' LIMIT 1), 250.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Shrimp / hipon (raw)' LIMIT 1), 150.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Sibuyas / onion (raw)' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bawang / garlic (raw)' LIMIT 1), 18.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Cabbage / repolyo (raw)' LIMIT 1), 150.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Carrot (raw)' LIMIT 1), 80.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Green beans (raw)' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Banana blossom / puso ng saging (raw) (est.)' LIMIT 1), 200.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Pork chicharon (pork rinds)' LIMIT 1), 50.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Cooking oil (coconut oil)' LIMIT 1), 28.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Fish sauce / patis' LIMIT 1), 54.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Annatto powder / atsuete (est.)' LIMIT 1), 1.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Vinegar / suka' LIMIT 1), 30.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Black pepper (ground)' LIMIT 1), 1.00);

-- --------------------------------------------
-- 3. Bibingkoy
-- --------------------------------------------
INSERT INTO `recipes` (`name`, `description`, `servings`, `instructions`) VALUES
('Bibingkoy',
 'Cavite City steamed glutinous rice cakes filled with sweet mung-bean paste, served with coconut sauce. Per serving (audit): 395 kcal | 64 g carbs | 8 g protein | 13 g fat.',
 8,
 '1. Simmer the mung beans in water until soft. Drain any excess water.
2. Mash the beans and place them in a pan with 100 g sugar, salt, and oil.
3. Cook over low heat, stirring continuously, until the mixture thickens into a paste. Cool completely.
4. Combine the glutinous rice flour with water (240 ml, added gradually), kneading in the butter if desired, until a smooth, pliable dough forms.
5. Divide the dough into 8 equal portions. Flatten each portion and place a spoonful of mung-bean paste in the center.
6. Seal the dough around the filling and shape into thick patties or balls.
7. Steam the filled rice cakes over banana leaves for 15-20 minutes until cooked through.
8. For the sauce, simmer the coconut milk, 100 g sugar, and salt in a saucepan, stirring until slightly thickened.
9. Serve the warm bibingkoy topped with coconut sauce and toasted sesame seeds.');
SET @recipe_id = LAST_INSERT_ID();

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(@recipe_id, (SELECT id FROM foods WHERE name = 'Glutinous rice flour / malagkit' LIMIT 1), 300.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Butter' LIMIT 1), 14.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Mung beans / monggo (dry, split)' LIMIT 1), 150.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'White sugar' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Salt' LIMIT 1), 1.50),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Cooking oil (coconut oil)' LIMIT 1), 14.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Coconut milk / gata' LIMIT 1), 400.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'White sugar' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Salt' LIMIT 1), 1.50),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Sesame seeds' LIMIT 1), 9.00);

-- --------------------------------------------
-- 4. Cavite-style Bacalao
-- --------------------------------------------
INSERT INTO `recipes` (`name`, `description`, `servings`, `instructions`) VALUES
('Cavite-style Bacalao',
 'Traditional Cavite Lenten dish of desalted salted cod stewed with potatoes, chickpeas and tomatoes. Per serving (audit): 375 kcal | 22 g carbs | 52 g protein | 8 g fat.',
 6,
 '1. Rinse the dried salted cod thoroughly. Soak it in plenty of cold water in the refrigerator for 12-24 hours, changing the water several times until excess salt is removed.
2. Drain the fish, remove skin and bones, and break it into large flakes.
3. Heat oil in a pot and saute the garlic and onion until softened.
4. Add the tomatoes (along with paprika and tomato paste, if using) and cook until broken down.
5. Add the potatoes and water or unsalted fish stock (1 cup / 240 ml). Cover and simmer until the potatoes are nearly tender.
6. Gently fold in the chickpeas and flaked bacalao. Simmer until heated through and the potatoes are fully tender.
7. Taste before adding any salt (desalted cod still retains residual sodium).
8. Finish with black pepper and optional chopped parsley or spring onion. Serve hot.');
SET @recipe_id = LAST_INSERT_ID();

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(@recipe_id, (SELECT id FROM foods WHERE name = 'Dried salted cod / bacalao' LIMIT 1), 450.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Chickpeas / garbanzos (canned, drained)' LIMIT 1), 240.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Potato (raw)' LIMIT 1), 300.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Kamatis / tomato (raw)' LIMIT 1), 240.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Sibuyas / onion (raw)' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bawang / garlic (raw)' LIMIT 1), 12.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Cooking oil (coconut oil)' LIMIT 1), 28.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Paprika' LIMIT 1), 2.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Black pepper (ground)' LIMIT 1), 1.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Tomato paste' LIMIT 1), 16.00);

-- --------------------------------------------
-- 5. Cavite Almondigas (Misua and Patola Soup)
-- --------------------------------------------
INSERT INTO `recipes` (`name`, `description`, `servings`, `instructions`) VALUES
('Cavite Almondigas (Misua and Patola Soup)',
 'Cavite-style pork meatball soup with misua noodles and patola (sponge gourd). Per serving (audit): 280 kcal | 19 g carbs | 22 g protein | 13 g fat.',
 6,
 '1. In a bowl, combine ground pork, egg, breadcrumbs, garlic, and black pepper. Mix just until combined.
2. Shape into small meatballs, about 2-3 cm wide. Refrigerate while preparing the soup.
3. Heat oil in a pot and saute the garlic and onion until fragrant.
4. Add the water or light pork broth (1.5 liters) and bring to a gentle boil.
5. Carefully drop in the meatballs and simmer until cooked through, about 8-10 minutes depending on size.
6. Add the sliced patola and simmer until tender.
7. Season with fish sauce.
8. Add the dry misua noodles and cook briefly according to package directions, usually 1-3 minutes.
9. Adjust seasoning, garnish with spring onion, and serve hot.');
SET @recipe_id = LAST_INSERT_ID();

INSERT INTO `recipe_ingredients` (`recipe_id`, `food_id`, `quantity_grams`) VALUES
(@recipe_id, (SELECT id FROM foods WHERE name = 'Ground pork, lean (raw)' LIMIT 1), 400.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Whole egg (raw)' LIMIT 1), 45.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Breadcrumbs (dry)' LIMIT 1), 15.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bawang / garlic (raw)' LIMIT 1), 6.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Black pepper (ground)' LIMIT 1), 0.50),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Misua / wheat vermicelli (dry) (est.)' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Patola / sponge gourd (raw)' LIMIT 1), 300.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Sibuyas / onion (raw)' LIMIT 1), 100.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Bawang / garlic (raw)' LIMIT 1), 9.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Cooking oil (coconut oil)' LIMIT 1), 14.00),
(@recipe_id, (SELECT id FROM foods WHERE name = 'Fish sauce / patis' LIMIT 1), 18.00);
