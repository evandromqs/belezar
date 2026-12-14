import Link from "next/link";
import { notFound } from "next/navigation";
import { todos, um } from "@/lib/db";
import { usuarioAtual } from "@/lib/auth";
import { hhmm, hoje, somarDias, diaSemana } from "@/lib/tempo";
import { diasAbertos, JANELA_DIAS } from "@/lib/agenda";
import Agendar from "@/components/Agendar";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await um("SELECT nome, cidade FROM saloes WHERE slug = ?", slug);
  return { title: s ? `${s.nome} — ${s.cidade}` : "Salão" };
}

export default async function Salao({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const salao = await um("SELECT * FROM saloes WHERE slug = ?", slug);
  if (!salao) notFound();
  const u = await usuarioAtual();
  const servicos = await todos("SELECT id, nome, duracao, preco FROM servicos WHERE salao_id = ? AND ativo = 1 ORDER BY nome", salao.id);
  const profissionais = await todos("SELECT id, nome, especialidade FROM profissionais WHERE salao_id = ? AND ativo = 1 ORDER BY nome", salao.id);
  const vinculos = await todos(
    `SELECT ps.profissional_id AS p, ps.servico_id AS s FROM profissional_servicos ps
     JOIN profissionais pr ON pr.id = ps.profissional_id WHERE pr.salao_id = ?`, salao.id);
  const abertos = diasAbertos(salao.dias);
  const dias = Array.from({ length: JANELA_DIAS + 1 }, (_, i) => {
    const iso = somarDias(hoje(), i);
    return { iso, dow: diaSemana(iso), aberto: abertos.includes(diaSemana(iso)) };
  });
  const pronto = servicos.length > 0 && profissionais.length > 0;
  return (
    <div className="pagina"><div className="container" style={{ maxWidth: 860 }}>
      <Link href="/saloes" className="pequeno">← Todos os salões</Link>
      <h1 style={{ marginTop: 10 }}>{salao.nome}</h1>
      <p className="suave">📍 {salao.cidade}{salao.endereco ? ` · ${salao.endereco}` : ""} · 🕘 {hhmm(salao.abre)}–{hhmm(salao.fecha)}{salao.telefone ? ` · 📞 ${salao.telefone}` : ""}</p>
      {salao.descricao && <p>{salao.descricao}</p>}
      {u?.papel === "dono" && <div className="aviso info">Você está numa conta de salão. Para agendar, entre com uma conta de cliente.</div>}
      {pronto ? (
        <Agendar
          salaoId={salao.id} slug={salao.slug}
          logado={u?.papel === "cliente"}
          servicos={servicos as never} profissionais={profissionais as never}
          vinculos={vinculos as never} dias={dias}
        />
      ) : <div className="cartao vazio">Este salão ainda está montando a agenda. Volte em breve!</div>}
    </div></div>
  );
}
