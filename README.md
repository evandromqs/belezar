# Belezar

Agendamento online para salões de beleza (Next.js 16 + PostgreSQL/Neon).

## Variáveis de ambiente
- `DATABASE_URL` — Postgres (a integração Neon da Vercel já injeta; também aceita `POSTGRES_URL`).
- `SESSION_SECRET` — texto longo e aleatório (obrigatório em produção).
- `COOKIE_INSECURE=1` — só para testar `next start` em http local.

## Banco
`schema.sql` é idempotente. O app o aplica sozinho na primeira conexão de cada instância
(com advisory lock), então **não há passo manual**. Para aplicar à mão: `npm run db:schema`.
`lib/schema.ts` espelha `schema.sql`; após editar o SQL, rode `npm run schema:sync`.
A reserva dupla é barrada pelo próprio banco (restrição `sem_reserva_dupla`, `EXCLUDE USING gist`).

## Rodar local
```bash
npm install
echo 'DATABASE_URL=postgresql://...' > .env.local
npm run dev
npm run seed   # opcional: dono@demo.com / cliente@demo.com, senha demo123
```

## Notas
- Plano Fundador: os 10 primeiros salões cadastrados ganham 30 dias de teste; a cobrança (R$ 39/mês) ainda não está integrada a um meio de pagamento.
