// Gerado a partir de schema.sql (npm run schema:sync). Embutido para não depender de arquivos em disco.
export const SCHEMA_SQL = String.raw`
-- Schema do Belezar (PostgreSQL). Idempotente: pode ser executado quantas vezes quiser.
-- O app também o aplica sozinho na primeira conexão (lib/schema.ts espelha este arquivo).

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  papel TEXT NOT NULL CHECK (papel IN ('cliente','dono')),
  telefone TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saloes (
  id SERIAL PRIMARY KEY,
  dono_id INTEGER NOT NULL UNIQUE REFERENCES usuarios(id),
  nome TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  cidade TEXT NOT NULL,
  endereco TEXT,
  telefone TEXT,
  descricao TEXT,
  abre INTEGER NOT NULL DEFAULT 540,
  fecha INTEGER NOT NULL DEFAULT 1140,
  dias TEXT NOT NULL DEFAULT '1,2,3,4,5,6',
  fundador INTEGER NOT NULL DEFAULT 0,
  teste_ate DATE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS servicos (
  id SERIAL PRIMARY KEY,
  salao_id INTEGER NOT NULL REFERENCES saloes(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  duracao INTEGER NOT NULL CHECK (duracao > 0),
  preco INTEGER NOT NULL CHECK (preco >= 0),
  ativo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS profissionais (
  id SERIAL PRIMARY KEY,
  salao_id INTEGER NOT NULL REFERENCES saloes(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  especialidade TEXT,
  ativo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS profissional_servicos (
  profissional_id INTEGER NOT NULL REFERENCES profissionais(id) ON DELETE CASCADE,
  servico_id INTEGER NOT NULL REFERENCES servicos(id) ON DELETE CASCADE,
  PRIMARY KEY (profissional_id, servico_id)
);

-- Proteção contra reserva dupla: o próprio banco recusa dois agendamentos confirmados
-- do mesmo profissional com horários que se sobrepõem (restrição de exclusão sobre "periodo").
CREATE TABLE IF NOT EXISTS agendamentos (
  id SERIAL PRIMARY KEY,
  salao_id INTEGER NOT NULL REFERENCES saloes(id),
  servico_id INTEGER NOT NULL REFERENCES servicos(id),
  profissional_id INTEGER NOT NULL REFERENCES profissionais(id),
  cliente_id INTEGER NOT NULL REFERENCES usuarios(id),
  data DATE NOT NULL,
  inicio INTEGER NOT NULL,
  fim INTEGER NOT NULL CHECK (fim > inicio),
  preco INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmado' CHECK (status IN ('confirmado','cancelado')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  periodo INT8RANGE GENERATED ALWAYS AS (
    int8range(
      (data - DATE '2000-01-01')::bigint * 1440 + inicio,
      (data - DATE '2000-01-01')::bigint * 1440 + fim
    )
  ) STORED,
  CONSTRAINT sem_reserva_dupla EXCLUDE USING gist (profissional_id WITH =, periodo WITH &&)
    WHERE (status = 'confirmado')
);
CREATE INDEX IF NOT EXISTS idx_ag_prof_data ON agendamentos(profissional_id, data);
CREATE INDEX IF NOT EXISTS idx_ag_cliente ON agendamentos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_ag_salao_data ON agendamentos(salao_id, data);

CREATE TABLE IF NOT EXISTS lista_espera (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  whatsapp TEXT,
  salao TEXT NOT NULL,
  cidade TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;
