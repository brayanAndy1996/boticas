-- Roles de la base (spec 001). Repetible. Se ejecuta con un superusuario, conectado a la
-- base de la aplicación:
--   psql -v ON_ERROR_STOP=1 -v clave_migrador=... -v clave_app=... -d boticas -f roles.sql
-- Las claves por defecto sirven solo en local y en CI; en un servidor real se pasan siempre.
-- migrador: dueño de la base y de las tablas; aplica las migraciones.
-- app: la aplicación; sin privilegios propios, los permisos los dan las migraciones.
-- Otra base del mismo servidor (pruebas): CREATE DATABASE x OWNER migrador;
\set ON_ERROR_STOP on
\if :{?clave_migrador}
\else
  \set clave_migrador 'migrador'
\endif
\if :{?clave_app}
\else
  \set clave_app 'app'
\endif

SELECT 'CREATE ROLE migrador' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'migrador') \gexec
SELECT 'CREATE ROLE app' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app') \gexec

ALTER ROLE migrador WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
  PASSWORD :'clave_migrador';
ALTER ROLE app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
  PASSWORD :'clave_app';

SELECT format('ALTER DATABASE %I OWNER TO migrador', current_database()) \gexec
