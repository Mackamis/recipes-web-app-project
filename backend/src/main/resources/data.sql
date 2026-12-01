insert into role ( name ) values
   ( 'ROLE_USER' );
insert into role ( name ) values
   ( 'ROLE_ADMIN' );

insert into users (
   username,
   password,
   email,
   phone,
   region,
   bio,
   enabled,
   last_password_reset_date
) values
   ( 'user',
     '$2a$04$Vbug2lwwJGrvUXTj6z7ff.97IzVBkrJ1XfApfGNl.Z695zqcnPYra',
     'user@example.com',
     '0611234567',
     'Vojvodina',
     'Test user',
     true,
     '2020-01-01 00:00:00' );
insert into users (
   username,
   password,
   email,
   phone,
   region,
   bio,
   enabled,
   last_password_reset_date
) values
   ( 'admin',
     '$2a$04$Vbug2lwwJGrvUXTj6z7ff.97IzVBkrJ1XfApfGNl.Z695zqcnPYra',
     'admin@example.com',
     '0627654321',
     'Vojvodina',
     'Test admin',
     true,
     '2020-01-01 00:00:00' );

insert into user_role (
   user_id,
   role_id
) values
   ( 1,
     1 );
insert into user_role (
   user_id,
   role_id
) values
   ( 2,
     1 );
insert into user_role (
   user_id,
   role_id
) values
   ( 2,
     2 );