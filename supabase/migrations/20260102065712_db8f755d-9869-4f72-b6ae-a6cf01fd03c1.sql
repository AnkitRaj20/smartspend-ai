-- Recreate pg_net in a non-public schema (pg_net does not support ALTER EXTENSION ... SET SCHEMA)
CREATE SCHEMA IF NOT EXISTS extensions;

DROP EXTENSION IF EXISTS pg_net;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
