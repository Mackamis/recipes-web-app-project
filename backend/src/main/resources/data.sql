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