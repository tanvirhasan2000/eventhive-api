import { Pool } from "pg";
import { config } from "./env.js";

export const pool = new Pool({
  connectionString: config.connection_string,
});

const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL CHECK (char_length(btrim(name)) > 0),
    email       VARCHAR(255) NOT NULL CHECK (char_length(btrim(email)) > 0),
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'attendee'
                CHECK (role IN ('attendee', 'organizer')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  -- Case-insensitive unique email
  CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_key
    ON users (LOWER(email));

  CREATE TABLE IF NOT EXISTS events (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(200)  NOT NULL CHECK (char_length(btrim(title)) > 0),
    description      TEXT          NOT NULL CHECK (char_length(btrim(description)) > 0),
    category         VARCHAR(100)  NOT NULL CHECK (char_length(btrim(category)) > 0),
    date             TIMESTAMPTZ   NOT NULL,
    location         VARCHAR(255)  NOT NULL CHECK (char_length(btrim(location)) > 0),
    total_seats      INTEGER       NOT NULL CHECK (total_seats > 0),
    available_seats  INTEGER       NOT NULL,
    price            NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    organizer_id     INTEGER       NOT NULL REFERENCES users(id),
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT events_available_seats_range
      CHECK (available_seats >= 0 AND available_seats <= total_seats)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id              SERIAL PRIMARY KEY,
    -- Deleting an event also deletes its bookings. The app must first
    -- refuse deletion if any booking is still confirmed.
    event_id        INTEGER       NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    attendee_id     INTEGER       NOT NULL REFERENCES users(id),
    tickets_booked  INTEGER       NOT NULL CHECK (tickets_booked > 0),
    total_price     NUMERIC(20,2) NOT NULL CHECK (total_price >= 0),
    status          VARCHAR(20)   NOT NULL DEFAULT 'confirmed'
                    CHECK (status IN ('confirmed', 'cancelled')),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
  );

  -- Indexes for foreign key lookups
  CREATE INDEX IF NOT EXISTS events_organizer_id_idx ON events (organizer_id);
  CREATE INDEX IF NOT EXISTS bookings_event_id_idx ON bookings (event_id);
  CREATE INDEX IF NOT EXISTS bookings_attendee_id_idx ON bookings (attendee_id);

  -- Refresh updated_at automatically on every update
  CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  DROP TRIGGER IF EXISTS users_set_updated_at ON users;
  CREATE TRIGGER users_set_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

  DROP TRIGGER IF EXISTS events_set_updated_at ON events;
  CREATE TRIGGER events_set_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

  DROP TRIGGER IF EXISTS bookings_set_updated_at ON bookings;
  CREATE TRIGGER bookings_set_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
`;

export const initDB = async (): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(schema);
    await client.query("COMMIT");
    console.log("Database initialized");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error initializing database:", error);
    throw error;
  } finally {
    client.release();
  }
};