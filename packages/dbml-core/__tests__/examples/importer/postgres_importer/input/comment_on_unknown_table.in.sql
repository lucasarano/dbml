CREATE TYPE address AS (
  street text,
  city text
);
COMMENT ON COLUMN address.city IS 'City or town';

CREATE FOREIGN TABLE remote_users (
  id int,
  name text
) SERVER other_db;
COMMENT ON COLUMN remote_users.name IS 'Name on the other server';

COMMENT ON COLUMN public.orders.user_id IS 'Table created in another file';

CREATE TABLE users (
  id int PRIMARY KEY,
  name text
);
COMMENT ON TABLE users IS 'People who can sign in';
COMMENT ON COLUMN users.name IS 'Full name';

CREATE VIEW user_names AS
  SELECT users.id, users.name FROM users;
COMMENT ON COLUMN user_names.name IS 'Name shown in lists';
