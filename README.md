# Belezar

Agendamento online para salões de beleza (Next.js 16 + SQLite embutido do Node 22).

## Rodar
```bash
npm install
npm run dev          # http://localhost:3000 (cria data/belezar.db)
npm run seed         # opcional: salão de demonstração
```
Demo: dono `dono@demo.com` / cliente `cliente@demo.com`, senha `demo123`.

Produção: `npm run build && npm start`. Variáveis: `DATABASE_PATH`, `SESSION_SECRET` (obrigatória em produção), `COOKIE_INSECURE=1` (só para testar em http).

## Notas
- Reserva dupla é impedida dentro de uma transação SQLite.
- Plano Fundador: os 10 primeiros salões cadastrados ganham 30 dias de teste; **a cobrança (R$ 39/mês) ainda não está integrada a um gateway**.
- Lista de espera fica na tabela `lista_espera`.
