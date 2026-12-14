import { todos, um, inserir, violouExclusao, type Linha } from "./db";
import { agoraMin, dataValida, diaSemana, hoje, somarDias } from "./tempo";

export const PASSO = 30; // minutos entre inícios de horário
export const JANELA_DIAS = 30; // até quantos dias à frente se pode agendar

export const diasAbertos = (dias: string) => dias.split(",").filter(Boolean).map(Number);

type Ctx = { erro: string } | { erro?: undefined; salao: Linha; servico: Linha; prof: Linha };

/** Valida salão/serviço/profissional e devolve os dados, ou um erro em português. */
async function contexto(salaoId: number, servicoId: number, profId: number): Promise<Ctx> {
  const salao = await um("SELECT * FROM saloes WHERE id = ?", salaoId);
  const servico = await um("SELECT * FROM servicos WHERE id = ? AND salao_id = ? AND ativo = 1", servicoId, salaoId);
  const prof = await um("SELECT * FROM profissionais WHERE id = ? AND salao_id = ? AND ativo = 1", profId, salaoId);
  if (!salao || !servico || !prof) return { erro: "Serviço ou profissional indisponível." };
  const faz = await um("SELECT 1 AS x FROM profissional_servicos WHERE profissional_id = ? AND servico_id = ?", profId, servicoId);
  if (!faz) return { erro: "Este profissional não realiza o serviço escolhido." };
  return { salao, servico, prof };
}

function dataPermitida(salao: { dias: string }, data: string) {
  if (!dataValida(data)) return false;
  const h = hoje();
  if (data < h || data > somarDias(h, JANELA_DIAS)) return false;
  return diasAbertos(salao.dias).includes(diaSemana(data));
}

/** Inícios (em minutos) livres para o profissional naquela data. */
export async function horariosLivres(salaoId: number, servicoId: number, profId: number, data: string): Promise<number[]> {
  const c = await contexto(salaoId, servicoId, profId);
  if (!("salao" in c) || !dataPermitida(c.salao as { dias: string }, data)) return [];
  const { salao, servico } = c;
  const ocupados = (await todos(
    "SELECT inicio, fim FROM agendamentos WHERE profissional_id = ? AND data = ? AND status = 'confirmado'",
    profId, data,
  )) as { inicio: number; fim: number }[];
  const minimo = data === hoje() ? agoraMin() + 15 : -1; // antecedência mínima de 15 min
  const livres: number[] = [];
  for (let ini = salao.abre as number; ini + (servico.duracao as number) <= (salao.fecha as number); ini += PASSO) {
    const fim = ini + (servico.duracao as number);
    if (ini < minimo) continue;
    if (ocupados.some((o) => ini < o.fim && fim > o.inicio)) continue;
    livres.push(ini);
  }
  return livres;
}

export async function criarAgendamento(p: {
  clienteId: number; salaoId: number; servicoId: number; profId: number; data: string; inicio: number;
}): Promise<{ erro: string } | { id: number }> {
  const c = await contexto(p.salaoId, p.servicoId, p.profId);
  if (!("salao" in c)) return { erro: c.erro };
  if (!dataPermitida(c.salao as { dias: string }, p.data)) return { erro: "O salão não atende nesta data." };
  const ocupado = { erro: "Esse horário acabou de ser ocupado. Escolha outro." };
  if (!(await horariosLivres(p.salaoId, p.servicoId, p.profId, p.data)).includes(p.inicio)) return ocupado;
  const fim = p.inicio + (c.servico.duracao as number);
  const dup = await um(
    `SELECT 1 AS x FROM agendamentos WHERE cliente_id = ? AND data = ? AND status = 'confirmado' AND inicio < ? AND fim > ?`,
    p.clienteId, p.data, fim, p.inicio,
  );
  if (dup) return { erro: "Você já tem um agendamento que conflita com esse horário." };
  try {
    // A restrição de exclusão do banco (sem_reserva_dupla) é a garantia final contra reservas simultâneas.
    const id = await inserir(
      `INSERT INTO agendamentos (salao_id, servico_id, profissional_id, cliente_id, data, inicio, fim, preco)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      p.salaoId, p.servicoId, p.profId, p.clienteId, p.data, p.inicio, fim, c.servico.preco as number,
    );
    return { id };
  } catch (e) {
    if (violouExclusao(e)) return ocupado;
    throw e;
  }
}
