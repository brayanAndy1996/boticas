-- Tablas de demostración; solo las aplican las pruebas.
CREATE SCHEMA demo;
GRANT USAGE ON SCHEMA demo TO app;

CREATE TABLE demo.maestro (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL,
  nombre text NOT NULL
);
COMMENT ON TABLE demo.maestro IS 'clase:maestro';
ALTER TABLE demo.maestro ENABLE ROW LEVEL SECURITY;
ALTER TABLE demo.maestro FORCE ROW LEVEL SECURITY;
CREATE POLICY por_empresa ON demo.maestro
  USING (empresa_id = plataforma.empresa_actual())
  WITH CHECK (empresa_id = plataforma.empresa_actual());
GRANT SELECT, INSERT, UPDATE, DELETE ON demo.maestro TO app;

CREATE TABLE demo.hecho (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL,
  detalle text NOT NULL
);
COMMENT ON TABLE demo.hecho IS 'clase:hecho';
ALTER TABLE demo.hecho ENABLE ROW LEVEL SECURITY;
ALTER TABLE demo.hecho FORCE ROW LEVEL SECURITY;
CREATE POLICY por_empresa ON demo.hecho
  USING (empresa_id = plataforma.empresa_actual())
  WITH CHECK (empresa_id = plataforma.empresa_actual());
GRANT SELECT, INSERT ON demo.hecho TO app;
