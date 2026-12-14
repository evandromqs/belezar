import Link from "next/link";
import { exigirUsuario, salaoDoDono } from "@/lib/auth";
import { todos } from "@/lib/db";
import { brl, dataLonga, dataValida, hhmm, hoje, somarDias } from "@/lib/tempo";
import BotaoCancelar from "@/components/ConfirmarCancelar";

export default async function Agenda({ searchParams }: { searchParams: Promise<{ data?: string }> }) {
  const u = await exigirUsuario("dono", "/painel");
  const salao = (await salaoDoDono(u.id))!;
  const { data: d } = await searchParams;
  const data = d && dataValida(d) ? d : hoje();
  const ags = await todos(
    `SELECT a.*, s.nome AS servico, p.nome AS profissional, c.nome AS cliente, c.telefone AS tel, c.email
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     JOIN profissionais p ON p.id = a.profissional_id
     JOIN usuarios c ON c.id = a.cliente_id
     WHERE a.salao_id = ? AND a.data = ? ORDER BY a.inicio`, salao.id, data);
  const profs = await todos("SELECT id, nome FROM profissionais WHERE salao_id = ? ORDER BY ativo DESC, nome", salao.id);
  const ativos = ags.filter((a) => a.status === "confirmado");
  const total = ativos.reduce((t, a) => t + a.preco, 0);
  const proximos = await todos(
    `SELECT data, COUNT(*) AS n FROM agendamentos WHERE salao_id = ? AND status = 'confirmado' AND data > ? AND data <= ? GROUP BY data ORDER BY data`,
    salao.id, data, somarDias(data, 7));

  if (profs.length === 0) {
    return <div className="aviso info">Antes de receber agendamentos, cadastre seus <Link href="/painel/servicos">serviços</Link> e <Link href="/painel/profissionais">profissionais</Link>.</div>;
  }
  return (
    <>
      <div className="datas-nav">
        <Link className="btn sec peq" href={`/painel?data=${somarDias(data, -1)}`}>←</Link>
        <form><input type="date" name="data" defaultValue={data} aria-label="Data" /> <button className="btn peq">Ir</button></form>
        <Link className="btn sec peq" href={`/painel?data=${somarDias(data, 1)}`}>→</Link>
        {data !== hoje() && <Link className="btn sec peq" href="/painel">Hoje</Link>}
      </div>
      <div className="linha" style={{ marginBottom: 18 }}>
        <h2 style={{ margin: 0, fontSize: "1.5rem" }}>{dataLonga(data)}</h2>
        <span className="suave">{ativos.length} agendamento(s) · previsto {brl(total)}</span>
      </div>
      {profs.map((p) => {
        const lista = ags.filter((a) => a.profissional_id === p.id);
        return (
          <section key={p.id} className="cartao agenda-prof">
            <h3 style={{ marginBottom: 0 }}>{p.nome}</h3>
            {lista.length === 0 ? <p className="suave" style={{ margin: "8px 0 0" }}>Nenhum agendamento.</p> : lista.map((a) => (
              <div key={a.id} className={`slot ${a.status}`}>
                <span className="hora">{hhmm(a.inicio)}–{hhmm(a.fim)}</span>
                <span style={{ flex: 1 }}><b>{a.servico}</b> · {a.cliente}{a.tel ? ` · ${a.tel}` : ""}<br /><span className="suave pequeno">{a.email} · {brl(a.preco)}</span></span>
                {a.status === "confirmado" ? <BotaoCancelar id={a.id} /> : <span className="etiqueta cinza">Cancelado</span>}
              </div>
            ))}
          </section>
        );
      })}
      {proximos.length > 0 && (
        <p className="suave pequeno">Nos próximos 7 dias: {proximos.map((x) => (
          <Link key={x.data} href={`/painel?data=${x.data}`} style={{ marginRight: 12 }}>{x.data.slice(8)}/{x.data.slice(5, 7)} ({x.n})</Link>
        ))}</p>
      )}
    </>
  );
}
