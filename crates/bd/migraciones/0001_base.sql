-- Lo común a todos los módulos. Los roles los crea infra/postgres/roles.sql.
CREATE SCHEMA plataforma;
GRANT USAGE ON SCHEMA plataforma TO app;

-- Empresa de la transacción en curso. Tras una transacción que la fijó, el valor queda como
-- texto vacío y no como nulo: ambos significan «sin empresa» y no coinciden con ninguna fila.
-- Toda política de empresa usa esta función.
CREATE FUNCTION plataforma.empresa_actual() RETURNS uuid
  LANGUAGE sql STABLE
  RETURN nullif(current_setting('app.empresa_id', true), '')::uuid;
