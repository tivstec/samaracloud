-- Estrutura inicial do banco de dados

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  perfil VARCHAR(50) NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(200) NOT NULL,
  tipo VARCHAR(80),
  email VARCHAR(150),
  telefone VARCHAR(50),
  created_by INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE processos (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(100) NOT NULL,
  assunto TEXT,
  area VARCHAR(100),
  fase VARCHAR(100),
  status VARCHAR(60) DEFAULT 'aberto',
  prazo_final DATE,
  prioridade VARCHAR(40) DEFAULT 'media',
  cliente_id INTEGER REFERENCES clientes(id) ON DELETE SET NULL,
  created_by INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE audiencias (
  id SERIAL PRIMARY KEY,
  processo_id INTEGER REFERENCES processos(id) ON DELETE CASCADE,
  data_hora TIMESTAMP NOT NULL,
  local VARCHAR(255),
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE andamentos (
  id SERIAL PRIMARY KEY,
  processo_id INTEGER REFERENCES processos(id) ON DELETE CASCADE,
  descricao TEXT NOT NULL,
  data_movimentacao DATE NOT NULL,
  origem VARCHAR(100),
  criado_em TIMESTAMP DEFAULT NOW()
);
