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
