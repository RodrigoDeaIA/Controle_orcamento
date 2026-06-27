-- Perfis vinculados ao Supabase Auth
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  usuario text NOT NULL UNIQUE CHECK (usuario IN ('rodrigo', 'victoria')),
  nome text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Despesas configuradas (orçamento base)
CREATE TABLE despesas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('compartilhada', 'rodrigo', 'victoria')),
  categoria text NOT NULL DEFAULT 'despesa' CHECK (categoria IN ('despesa', 'reserva')),
  valor_total numeric NOT NULL DEFAULT 0,
  valor_rodrigo numeric GENERATED ALWAYS AS (
    CASE tipo
      WHEN 'compartilhada' THEN valor_total / 2
      WHEN 'rodrigo' THEN valor_total
      ELSE 0
    END
  ) STORED,
  valor_victoria numeric GENERATED ALWAYS AS (
    CASE tipo
      WHEN 'compartilhada' THEN valor_total / 2
      WHEN 'victoria' THEN valor_total
      ELSE 0
    END
  ) STORED,
  meta_reserva numeric,
  descricao_objetivo text,
  ativo boolean DEFAULT true,
  ordem integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE lancamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mes text NOT NULL,
  data date NOT NULL,
  descricao text NOT NULL,
  despesa_id uuid REFERENCES despesas(id) ON DELETE SET NULL,
  tipo text NOT NULL CHECK (tipo IN ('despesa', 'reserva')),
  quem_pagou text CHECK (quem_pagou IN ('rodrigo', 'victoria', 'ambos')),
  valor_rodrigo numeric DEFAULT 0,
  valor_victoria numeric DEFAULT 0,
  observacao text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE reservas_mensais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mes text NOT NULL,
  despesa_id uuid REFERENCES despesas(id) ON DELETE CASCADE,
  guardou_rodrigo boolean DEFAULT false,
  guardou_victoria boolean DEFAULT false,
  valor_guardado_rodrigo numeric DEFAULT 0,
  valor_guardado_victoria numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(mes, despesa_id)
);

CREATE TABLE pagamentos_mes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mes text NOT NULL,
  despesa_id uuid REFERENCES despesas(id) ON DELETE CASCADE,
  quem_pagou text CHECK (quem_pagou IN ('rodrigo', 'victoria', 'ambos')),
  observacao text,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(mes, despesa_id)
);

CREATE TABLE rendas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mes text NOT NULL,
  usuario text NOT NULL CHECK (usuario IN ('rodrigo', 'victoria')),
  valor numeric NOT NULL,
  descricao text,
  UNIQUE(mes, usuario)
);

CREATE INDEX idx_lancamentos_mes ON lancamentos(mes);
CREATE INDEX idx_reservas_mensais_mes ON reservas_mensais(mes);
CREATE INDEX idx_pagamentos_mes_mes ON pagamentos_mes(mes);
CREATE INDEX idx_rendas_mes ON rendas(mes);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE despesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE lancamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas_mensais ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos_mes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rendas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Casal autenticado le profiles" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Casal autenticado le despesas" ON despesas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Casal autenticado gerencia despesas" ON despesas FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Casal autenticado le lancamentos" ON lancamentos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Casal autenticado gerencia lancamentos" ON lancamentos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Casal autenticado le reservas_mensais" ON reservas_mensais FOR SELECT TO authenticated USING (true);
CREATE POLICY "Casal autenticado gerencia reservas_mensais" ON reservas_mensais FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Casal autenticado le pagamentos_mes" ON pagamentos_mes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Casal autenticado gerencia pagamentos_mes" ON pagamentos_mes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Casal autenticado le rendas" ON rendas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Casal autenticado gerencia rendas" ON rendas FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Seed: despesas do orçamento
INSERT INTO despesas (nome, tipo, categoria, valor_total, meta_reserva, descricao_objetivo, ordem) VALUES
  ('Aluguel', 'compartilhada', 'despesa', 1000, NULL, NULL, 1),
  ('Mercado (mensal)', 'compartilhada', 'despesa', 700, NULL, NULL, 2),
  ('Mercado (1ª compra)', 'compartilhada', 'despesa', 1000, NULL, NULL, 3),
  ('Gasolina', 'compartilhada', 'despesa', 500, NULL, NULL, 4),
  ('Internet', 'compartilhada', 'despesa', 300, NULL, NULL, 5),
  ('Luz', 'compartilhada', 'despesa', 800, NULL, NULL, 6),
  ('Gás', 'compartilhada', 'despesa', 70, NULL, NULL, 7),
  ('Geladeira (parcelada)', 'compartilhada', 'despesa', 300, NULL, NULL, 8),
  ('Ração Banguela', 'compartilhada', 'despesa', 100, NULL, NULL, 9),
  ('Comer fora', 'compartilhada', 'despesa', 500, NULL, NULL, 10),
  ('Jataí', 'compartilhada', 'despesa', 400, NULL, NULL, 11),
  ('Formatura Matheus', 'compartilhada', 'despesa', 223, NULL, NULL, 12),
  ('Passagem para SP', 'compartilhada', 'despesa', 200, NULL, NULL, 13),
  ('Airbnb SP', 'compartilhada', 'despesa', 130, NULL, NULL, 14),
  ('Cartão besteiras', 'compartilhada', 'despesa', 1000, NULL, NULL, 15),
  ('Seguro carro', 'rodrigo', 'despesa', 380, NULL, NULL, 16),
  ('Pneu carro', 'rodrigo', 'reserva', 83.33, 1000, '~R$1.000 para cada troca', 17),
  ('Revisão do carro', 'rodrigo', 'reserva', 150, 1200, '~R$1.200 para cada revisão', 18),
  ('Farmácia', 'compartilhada', 'reserva', 100, NULL, 'Garantia de remédio ou necessidades de saúde', 19);
