-- pocetni podaci koji se upisuju u H2 bazu pri SVAKOM pokretanju aplikacije
-- (baza je u memoriji i create-drop, pa se posle restarta pravi ispocetka)
-- lozinka za oba test korisnika je 123

insert into role ( name ) values ( 'ROLE_USER' );
insert into role ( name ) values ( 'ROLE_ADMIN' );

-- obican korisnik (id = 1)
insert into users (
   full_name, username, password, email, phone, region,
   dietary_preference, bio, profile_image, member_since,
   enabled, last_password_reset_date
) values (
   'Test User', 'user',
   '$2a$04$Vbug2lwwJGrvUXTj6z7ff.97IzVBkrJ1XfApfGNl.Z695zqcnPYra',
   'user@example.com', '0611234567', 'Vojvodina',
   'NO_RESTRICTIONS', 'Test user', null, '2026-01-01 00:00:00',
   true, '2020-01-01 00:00:00'
);

-- administrator (id = 2)
insert into users (
   full_name, username, password, email, phone, region,
   dietary_preference, bio, profile_image, member_since,
   enabled, last_password_reset_date
) values (
   'Recipe Administrator', 'admin',
   '$2a$04$Vbug2lwwJGrvUXTj6z7ff.97IzVBkrJ1XfApfGNl.Z695zqcnPYra',
   'admin@example.com', '0627654321', 'Vojvodina',
   'NO_RESTRICTIONS', 'Test admin', null, '2026-01-01 00:00:00',
   true, '2020-01-01 00:00:00'
);

-- povezivanje korisnika i uloga (user -> USER, admin -> USER + ADMIN)
insert into user_role ( user_id, role_id ) values ( 1, 1 );
insert into user_role ( user_id, role_id ) values ( 2, 1 );
insert into user_role ( user_id, role_id ) values ( 2, 2 );

insert into catalog_entry (section, name, description) values ('mealTypes', 'Breakfast', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Lunch', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Dinner', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Main dishes', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Appetizers', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Salads', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Desserts', '');
insert into catalog_entry (section, name, description) values ('mealTypes', 'Drinks', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Soup', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Stew', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Pasta', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Pizza', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Sandwich', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Burger', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Risotto', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Meat dish', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Fish dish', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Vegetable dish', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Bakery product', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Cake', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Pie', '');
insert into catalog_entry (section, name, description) values ('dishTypes', 'Pancakes', '');
insert into catalog_entry (section, name, description) values ('dietaryTypes', 'Vegetarian', '');
insert into catalog_entry (section, name, description) values ('dietaryTypes', 'Vegan', '');
insert into catalog_entry (section, name, description) values ('dietaryTypes', 'Fasting', '');
insert into catalog_entry (section, name, description) values ('dietaryTypes', 'Non-fasting', '');
insert into catalog_entry (section, name, description) values ('dietaryTypes', 'Chrono', '');
insert into catalog_entry (section, name, description) values ('dietaryTypes', 'Pescatarian', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Vegetables', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Fruits', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Meat', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Fish', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Dairy products', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Grains', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Spices', '');
insert into catalog_entry (section, name, description) values ('foodCategories', 'Nuts', '');
insert into catalog_entry (section, name, description) values ('allergens', 'Milk', '');
insert into catalog_entry (section, name, description) values ('allergens', 'Gluten', '');
insert into catalog_entry (section, name, description) values ('allergens', 'Peanuts', '');

insert into recipe (name, servings, preparation_time, meal_type, dish_type, diet_type, origin, story, cover_image, status, author_id, author_region, created_at, average_rating, rating_count)
values ('Chicken strips', 2, 45, 'MAINS', 'MEAT_DISH', 'NON_FASTING', 'Novi Sad, Serbia',
   'Golden, crunchy chicken with a tender middle. Crunchy like takeaway, but baked at home.',
   'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
   'PUBLISHED', 1, 'Vojvodina', '2026-12-20 18:00:00', 4.7, 32);

insert into recipe (name, servings, preparation_time, meal_type, dish_type, diet_type, origin, story, cover_image, status, author_id, author_region, created_at, average_rating, rating_count)
values ('Tomato pasta salad', 4, 25, 'SALADS', 'PASTA', 'VEGAN', 'Italy',
   'A light pasta salad with fresh tomatoes and garlic oil. It tastes even better the next day.',
   'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80',
   'PUBLISHED', 2, 'Vojvodina', '2026-12-18 12:30:00', 4.4, 15);

insert into recipe (name, servings, preparation_time, meal_type, dish_type, diet_type, origin, story, cover_image, status, author_id, author_region, created_at, average_rating, rating_count)
values ('Fluffy pancakes', 4, 20, 'BREAKFAST', 'PANCAKES', 'VEGETARIAN', null,
   'Soft, golden pancakes for a slow weekend morning. Serve them with fruit or honey.',
   'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80',
   'PUBLISHED', 1, 'Vojvodina', '2026-12-15 09:00:00', 4.9, 41);

insert into recipe (name, servings, preparation_time, meal_type, dish_type, diet_type, origin, story, cover_image, status, author_id, author_region, created_at, average_rating, rating_count)
values ('Creamy onion risotto', 3, 40, 'DINNER', 'RISOTTO', 'VEGETARIAN', 'Milan, Italy',
   'A simple risotto made from pantry basics. The secret is to add the liquid slowly.',
   'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80',
   'PUBLISHED', 2, 'Vojvodina', '2026-12-10 19:15:00', 4.8, 24);

insert into recipe (name, servings, preparation_time, meal_type, dish_type, diet_type, origin, story, cover_image, status, author_id, author_region, created_at, average_rating, rating_count)
values ('Smoky paprika rice', 4, 35, 'LUNCH', 'VEGETABLE_DISH', 'VEGAN', null,
   'A one-pan lunch with tomatoes and smoked paprika. Add any vegetables you have left over.',
   'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
   'PUBLISHED', 1, 'Vojvodina', '2026-12-05 13:45:00', 4.5, 18);

insert into recipe_ingredient (recipe_id, ingredient_name, amount, unit) values
   (1, 'CHICKEN_BREAST', 400, 'g'),
   (1, 'FLOUR', 60, 'g'),
   (1, 'EGGS', 2, 'piece'),
   (1, 'PANKO', 100, 'g'),
   (1, 'PAPRIKA', 1, 'tsp'),
   (1, 'SALT', 0.5, 'tsp'),
   (1, 'BLACK_PEPPER', null, null),
   (1, 'OLIVE_OIL', 2, 'tbsp'),
   (2, 'PASTA', 350, 'g'),
   (2, 'TOMATOES', 300, 'g'),
   (2, 'GARLIC', 1, 'piece'),
   (2, 'OLIVE_OIL', 3, 'tbsp'),
   (2, 'SALT', null, null),
   (2, 'BLACK_PEPPER', null, null),
   (3, 'FLOUR', 250, 'g'),
   (3, 'MILK', 300, 'ml'),
   (3, 'EGGS', 3, 'piece'),
   (3, 'BUTTER', 40, 'g'),
   (3, 'SALT', 1, 'pinch'),
   (4, 'RICE', 250, 'g'),
   (4, 'ONION', 2, 'piece'),
   (4, 'BUTTER', 50, 'g'),
   (4, 'MILK', 100, 'ml'),
   (4, 'SALT', null, null),
   (5, 'RICE', 300, 'g'),
   (5, 'TOMATOES', 400, 'g'),
   (5, 'ONION', 1, 'piece'),
   (5, 'GARLIC', 2, 'piece'),
   (5, 'PAPRIKA', 2, 'tsp'),
   (5, 'OLIVE_OIL', 2, 'tbsp'),
   (5, 'SALT', null, null);

insert into recipe_step (recipe_id, step_order, title, description) values
   (1, 1, 'Prep the chicken', 'Heat the oven to 200 degrees C and line a tray. Pat the chicken dry and cut it into even strips.'),
   (1, 2, 'Coat for crunch', 'Mix paprika, salt and pepper into the panko. Dip each strip in flour, then in beaten egg, then in panko.'),
   (1, 3, 'Bake until golden', 'Drizzle with oil and bake for 25-30 minutes, turning halfway. The thickest part must reach 74 degrees C.'),
   (2, 1, 'Cook the pasta', 'Cook the pasta in salted water until al dente, then drain it and rinse with cold water.'),
   (2, 2, 'Make the dressing', 'Crush the garlic and mix it with olive oil, salt and pepper.'),
   (2, 3, 'Combine', 'Halve the tomatoes and toss everything together. Chill for 10 minutes before serving.'),
   (3, 1, 'Make the batter', 'Whisk the eggs, milk and melted butter. Add flour and salt and stir until just combined.'),
   (3, 2, 'Fry the pancakes', 'Pour small rounds into a warm buttered pan. Flip when bubbles appear and cook for 1 more minute.'),
   (4, 1, 'Soften the onion', 'Chop the onions and cook them gently in half of the butter for 10 minutes.'),
   (4, 2, 'Cook the rice', 'Stir in the rice, then add about 750 ml of hot water one ladle at a time, waiting until each is absorbed.'),
   (4, 3, 'Finish', 'Take the pan off the heat, stir in the milk and remaining butter, and season with salt.'),
   (5, 1, 'Start the base', 'Cook the chopped onion and garlic in olive oil for 5 minutes, then stir in the paprika.'),
   (5, 2, 'Add rice and tomatoes', 'Add the rice, chopped tomatoes, salt and 500 ml of hot water. Bring to a boil.'),
   (5, 3, 'Simmer', 'Cover and cook on low heat for about 20 minutes, until the rice is soft.');