"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exec, inserir, todos, um, transacao } from "@/lib/db";
import {
  confereSenha, encerrarSessao, exigirUsuario, hashSenha, iniciarSessao, salaoDoDono, usuarioAtual,
} from "@/lib/auth";
import { criarAgendamento, horariosLivres } from "@/lib/agenda";
import { emailValido, limpar, reaisParaCentavos, slugify } from "@/lib/texto";
import { paraMin, somarDias, hoje } from "@/lib/tempo";

export type Estado = { erro?: string; ok?: string } | undefined;

const LIMITE_FUNDADORES = 10;

/* ---------- Lista de espera ---------- */
export async function entrarNaListaEspera(_: Estado, f: FormData): Promise<Estado> {
  const nome = limpar(f.get("nome"), 80);
  const email = limpar(f.get("email"), 120).toLowerCase();
  const whatsapp = limpar(f.get("whatsapp"), 20);
  const salao = limpar(f.get("salao"), 80);
  const cidade = limpar(f.get("cidade"), 60);
  if (!nome || !salao || !cidade) return { erro: "Preencha nome, salão e cidade." };
  if (!emailValido(email)) return { erro: "Informe um e-mail válido." };
  const ja = await um("SELECT id FROM lista_espera WHERE email = ?", email);
  if (ja) return { ok: "Você já está na lista! Avisaremos por e-mail assim que abrir uma vaga." };
  await exec("INSERT INTO lista_espera (nome, email, whatsapp, salao, cidade) VALUES (?,?,?,?,?)", nome, email, whatsapp, salao, cidade);
  return { ok: `Pronto, ${nome.split(" ")[0]}! Você entrou na lista de espera do Plano Fundador.` };
}

/* ---------- Conta ---------- */
function destinoSeguro(p: string, padrao: string) {
  return p.startsWith("/") && !p.startsWith("//") ? p : padrao;
}

export async function cadastrar(_: Estado, f: FormData): Promise<Estado> {
  const nome = limpar(f.get("nome"), 80);
  const email = limpar(f.get("email"), 120).toLowerCase();
  const senha = String(f.get("senha") ?? "");
  const papel = f.get("papel") === "dono" ? "dono" : "cliente";
  const telefone = limpar(f.get("telefone"), 20);
  const proximo = limpar(f.get("proximo"), 200);
  if (nome.length < 2) return { erro: "Informe seu nome." };
  if (!emailValido(email)) return { erro: "Informe um e-mail válido." };
  if (senha.length < 6) return { erro: "A senha precisa ter pelo menos 6 caracteres." };
  if (await um("SELECT id FROM usuarios WHERE email = ?", email)) return { erro: "Este e-mail já está cadastrado. Tente entrar." };
  const novoId = await inserir("INSERT INTO usuarios (nome, email, senha_hash, papel, telefone) VALUES (?,?,?,?,?)",
    nome, email, hashSenha(senha), papel, telefone || null);
  await iniciarSessao(novoId);
  redirect(papel === "dono" ? "/painel" : destinoSeguro(proximo, "/saloes"));
}

export async function entrar(_: Estado, f: FormData): Promise<Estado> {
  const email = limpar(f.get("email"), 120).toLowerCase();
  const senha = String(f.get("senha") ?? "");
  const proximo = limpar(f.get("proximo"), 200);
  const u = await um("SELECT id, senha_hash, papel FROM usuarios WHERE email = ?", email);
  if (!u || !confereSenha(senha, u.senha_hash)) return { erro: "E-mail ou senha incorretos." };
  await iniciarSessao(u.id);
  redirect(u.papel === "dono" ? "/painel" : destinoSeguro(proximo, "/meus-agendamentos"));
}

export async function sair() {
  await encerrarSessao();
  redirect("/");
}

/* ---------- Cliente: horários e agendamento ---------- */
export async function buscarHorarios(salaoId: number, servicoId: number, profId: number, data: string) {
  return await horariosLivres(Number(salaoId), Number(servicoId), Number(profId), String(data));
}

export async function agendar(p: {
  salaoId: number; servicoId: number; profId: number; data: string; inicio: number;
}): Promise<{ erro: string } | { id: number }> {
  const u = await usuarioAtual();
  if (!u) return { erro: "Entre na sua conta para confirmar o agendamento." };
  if (u.papel !== "cliente") return { erro: "Contas de salão não fazem agendamentos. Use uma conta de cliente." };
  const r = await criarAgendamento({
    clienteId: u.id, salaoId: Number(p.salaoId), servicoId: Number(p.servicoId),
    profId: Number(p.profId), data: String(p.data), inicio: Number(p.inicio),
  });
  if ("id" in r) revalidatePath("/meus-agendamentos");
  return r;
}

/** Cancela um agendamento: o próprio cliente ou o dono do salão. */
export async function cancelarAgendamento(f: FormData) {
  const u = await exigirUsuario();
  const id = Number(f.get("id"));
  const ag = await um("SELECT a.*, s.dono_id FROM agendamentos a JOIN saloes s ON s.id = a.salao_id WHERE a.id = ?", id);
  if (!ag || ag.status !== "confirmado") return;
  if (ag.cliente_id !== u.id && ag.dono_id !== u.id) return;
  await exec("UPDATE agendamentos SET status = 'cancelado' WHERE id = ?", id);
  revalidatePath("/meus-agendamentos");
  revalidatePath("/painel");
}

/* ---------- Dono: salão ---------- */
function lerSalao(f: FormData) {
  const abre = paraMin(limpar(f.get("abre"), 5) || "09:00");
  const fecha = paraMin(limpar(f.get("fecha"), 5) || "19:00");
  const dias = [0, 1, 2, 3, 4, 5, 6].filter((d) => f.getAll("dias").includes(String(d)));
  return {
    nome: limpar(f.get("nome"), 80), cidade: limpar(f.get("cidade"), 60),
    endereco: limpar(f.get("endereco"), 150), telefone: limpar(f.get("telefone"), 20),
    descricao: limpar(f.get("descricao"), 400), abre, fecha, dias,
  };
}

function validarSalao(s: ReturnType<typeof lerSalao>): string | null {
  if (s.nome.length < 2) return "Informe o nome do salão.";
  if (!s.cidade) return "Informe a cidade.";
  if (s.fecha - s.abre < 60) return "O horário de fechamento deve ser pelo menos 1h depois da abertura.";
  if (!s.dias.length) return "Selecione ao menos um dia de funcionamento.";
  return null;
}

export async function criarSalao(_: Estado, f: FormData): Promise<Estado> {
  const u = await exigirUsuario("dono", "/painel");
  if (await salaoDoDono(u.id)) redirect("/painel");
  const s = lerSalao(f);
  const erro = validarSalao(s);
  if (erro) return { erro };
  await transacao(async (tx) => {
    await tx.exec("SELECT pg_advisory_xact_lock(727275)"); // serializa a contagem de fundadores
    const base = slugify(`${s.nome}-${s.cidade}`);
    let slug = base, n = 2;
    while (await tx.um("SELECT 1 AS x FROM saloes WHERE slug = ?", slug)) slug = `${base}-${n++}`;
    const fundadores = (await tx.um("SELECT COUNT(*) AS n FROM saloes WHERE fundador = 1"))!.n as number;
    const fundador = fundadores < LIMITE_FUNDADORES ? 1 : 0;
    const teste = fundador ? somarDias(hoje(), 30) : null;
    await tx.exec(`INSERT INTO saloes (dono_id, nome, slug, cidade, endereco, telefone, descricao, abre, fecha, dias, fundador, teste_ate)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      u.id, s.nome, slug, s.cidade, s.endereco, s.telefone, s.descricao, s.abre, s.fecha, s.dias.join(","), fundador, teste);
  });
  redirect("/painel/servicos");
}

export async function atualizarSalao(_: Estado, f: FormData): Promise<Estado> {
  const u = await exigirUsuario("dono", "/painel");
  const salao = await salaoDoDono(u.id);
  if (!salao) redirect("/painel");
  const s = lerSalao(f);
  const erro = validarSalao(s);
  if (erro) return { erro };
  await exec(`UPDATE saloes SET nome=?, cidade=?, endereco=?, telefone=?, descricao=?, abre=?, fecha=?, dias=? WHERE id=?`,
    s.nome, s.cidade, s.endereco, s.telefone, s.descricao, s.abre, s.fecha, s.dias.join(","), salao.id);
  revalidatePath("/", "layout");
  return { ok: "Dados do salão atualizados." };
}

/* ---------- Dono: serviços ---------- */
async function salaoOuSai() {
  const u = await exigirUsuario("dono", "/painel");
  const salao = await salaoDoDono(u.id);
  if (!salao) redirect("/painel");
  return salao;
}

export async function criarServico(_: Estado, f: FormData): Promise<Estado> {
  const salao = await salaoOuSai();
  const nome = limpar(f.get("nome"), 80);
  const preco = reaisParaCentavos(limpar(f.get("preco"), 15));
  const duracao = Number(f.get("duracao"));
  if (!nome) return { erro: "Informe o nome do serviço." };
  if (preco === null) return { erro: "Informe um preço válido, por exemplo 45,00." };
  if (!Number.isInteger(duracao) || duracao < 15 || duracao > 480) return { erro: "Duração deve ficar entre 15 e 480 minutos." };
  const sid = await inserir("INSERT INTO servicos (salao_id, nome, duracao, preco) VALUES (?,?,?,?)", salao.id, nome, duracao, preco);
  // Novos serviços já ficam disponíveis para todos os profissionais ativos (o dono ajusta depois).
  await exec(`INSERT INTO profissional_servicos (profissional_id, servico_id)
        SELECT id, ?::int FROM profissionais WHERE salao_id = ? AND ativo = 1`, sid, salao.id);
  revalidatePath("/painel/servicos");
  return { ok: `Serviço "${nome}" cadastrado.` };
}

export async function alternarServico(f: FormData) {
  const salao = await salaoOuSai();
  await exec("UPDATE servicos SET ativo = 1 - ativo WHERE id = ? AND salao_id = ?", Number(f.get("id")), salao.id);
  revalidatePath("/painel/servicos");
}

/* ---------- Dono: profissionais ---------- */
export async function criarProfissional(_: Estado, f: FormData): Promise<Estado> {
  const salao = await salaoOuSai();
  const nome = limpar(f.get("nome"), 80);
  const esp = limpar(f.get("especialidade"), 80);
  if (!nome) return { erro: "Informe o nome do profissional." };
  const pid = await inserir("INSERT INTO profissionais (salao_id, nome, especialidade) VALUES (?,?,?)", salao.id, nome, esp);
  await exec(`INSERT INTO profissional_servicos (profissional_id, servico_id)
        SELECT ?::int, id FROM servicos WHERE salao_id = ? AND ativo = 1`, pid, salao.id);
  revalidatePath("/painel/profissionais");
  return { ok: `${nome} adicionado(a) à equipe.` };
}

export async function salvarServicosDoProfissional(_: Estado, f: FormData): Promise<Estado> {
  const salao = await salaoOuSai();
  const id = Number(f.get("id"));
  if (!await um("SELECT 1 AS x FROM profissionais WHERE id = ? AND salao_id = ?", id, salao.id)) return { erro: "Profissional não encontrado." };
  const validos = (await todos("SELECT id FROM servicos WHERE salao_id = ?", salao.id)).map((s) => String(s.id));
  const escolhidos = f.getAll("servicos").map(String).filter((s) => validos.includes(s));
  await transacao(async (tx) => {
    await tx.exec("DELETE FROM profissional_servicos WHERE profissional_id = ?", id);
    for (const s of escolhidos) await tx.exec("INSERT INTO profissional_servicos VALUES (?,?)", id, Number(s));
  });
  revalidatePath("/painel/profissionais");
  return { ok: "Serviços atualizados." };
}

export async function alternarProfissional(f: FormData) {
  const salao = await salaoOuSai();
  await exec("UPDATE profissionais SET ativo = 1 - ativo WHERE id = ? AND salao_id = ?", Number(f.get("id")), salao.id);
  revalidatePath("/painel/profissionais");
}

