// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Usa variável de ambiente para permitir o caminho do arquivo no serviço (ex: /data/agendamentos.json)
const AGENDAMENTOS_FILE = process.env.AGENDAMENTOS_FILE || path.join(__dirname, 'agendamentos.json');
const PORT = process.env.PORT || 3000;

// Garante que o arquivo exista
if (!fs.existsSync(AGENDAMENTOS_FILE)) {
  console.log('Arquivo agendamentos.json não encontrado. Criando arquivo vazio em:', AGENDAMENTOS_FILE);
  // cria diretório se necessário
  const dir = path.dirname(AGENDAMENTOS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(AGENDAMENTOS_FILE, '[]', 'utf8');
}

// Funções utilitárias
const loadAgendamentos = () => {
  try {
    const data = fs.readFileSync(AGENDAMENTOS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Erro ao ler agendamentos, retornando array vazio:', err.message);
    return [];
  }
};

const saveAgendamentos = (agendamentos) => {
  try {
    fs.writeFileSync(AGENDAMENTOS_FILE, JSON.stringify(agendamentos, null, 2), 'utf8');
  } catch (err) {
    console.error('Erro ao salvar agendamentos:', err.message);
  }
};

// Rotas simples (exemplo)
app.get('/agendamentos', (req, res) => {
  const ags = loadAgendamentos();
  res.json(ags);
});

app.post('/agendamentos', (req, res) => {
  const agendamentos = loadAgendamentos();
  const novo = {
    id: Date.now(),
    ...req.body,
    timestamp: new Date().toISOString()
  };
  agendamentos.push(novo);
  saveAgendamentos(agendamentos);
  res.status(201).json(novo);
});

app.delete('/agendamentos/:id', (req, res) => {
  const id = Number(req.params.id);
  let agendamentos = loadAgendamentos();
  const antes = agendamentos.length;
  agendamentos = agendamentos.filter(a => Number(a.id) !== id);
  if (agendamentos.length === antes) return res.status(404).json({ error: 'Não encontrado' });
  saveAgendamentos(agendamentos);
  res.json({ ok: true });
});

// Inicia servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em: http://localhost:${PORT} (PORT=${PORT})`);
});
