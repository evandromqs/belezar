"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { agendar, buscarHorarios } from "@/app/actions";
import { brl, dataLonga, DIAS_CURTOS, duracaoTxt, hhmm } from "@/lib/tempo";

const MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
type Servico = { id: number; nome: string; duracao: number; preco: number };
type Prof = { id: number; nome: string; especialidade: string | null };
type Dia = { iso: string; dow: number; aberto: boolean };

export default function Agendar({ salaoId, slug, logado, servicos, profissionais, vinculos, dias }: {
  salaoId: number; slug: string; logado: boolean; servicos: Servico[]; profissionais: Prof[];
  vinculos: { p: number; s: number }[]; dias: Dia[];
}) {
  const router = useRouter();
  const [servicoId, setServicoId] = useState<number | null>(null);
  const [profId, setProfId] = useState<number | null>(null);
  const [data, setData] = useState<string | null>(null);
  const [horarios, setHorarios] = useState<number[] | null>(null);
  const [inicio, setInicio] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  const servico = servicos.find((s) => s.id === servicoId);
  const prof = profissionais.find((p) => p.id === profId);
  const profsDoServico = useMemo(
    () => profissionais.filter((p) => vinculos.some((v) => v.p === p.id && v.s === servicoId)),
    [profissionais, vinculos, servicoId],
  );

  useEffect(() => {
    setHorarios(null); setInicio(null);
    if (!servicoId || !profId || !data) return;
    let vivo = true;
    buscarHorarios(salaoId, servicoId, profId, data).then((h) => vivo && setHorarios(h));
    return () => { vivo = false; };
  }, [salaoId, servicoId, profId, data]);

  function confirmar() {
    if (!servicoId || !profId || !data || inicio === null) return;
    if (!logado) {
      router.push(`/entrar?proximo=${encodeURIComponent(`/saloes/${slug}`)}`);
      return;
    }
    setErro(null);
    iniciar(async () => {
      const r = await agendar({ salaoId, servicoId, profId, data, inicio });
      if ("erro" in r) {
        setErro(r.erro);
        setHorarios(await buscarHorarios(salaoId, servicoId, profId, data));
        setInicio(null);
      } else router.push("/meus-agendamentos?novo=1");
    });
  }

  return (
    <div style={{ marginTop: 28 }}>
      <section className="passo">
        <h3><span className="n">1</span> Serviço</h3>
        <div className="opcoes">
          {servicos.map((s) => (
            <button key={s.id} type="button" className={`opcao ${servicoId === s.id ? "sel" : ""}`}
              onClick={() => { setServicoId(s.id); setProfId(null); setData(null); }}>
              <strong>{s.nome}</strong><small>{duracaoTxt(s.duracao)} · {brl(s.preco)}</small>
            </button>
          ))}
        </div>
      </section>

      {servico && (
        <section className="passo">
          <h3><span className="n">2</span> Profissional</h3>
          {profsDoServico.length === 0 ? <p className="suave">Nenhum profissional disponível para este serviço.</p> : (
            <div className="opcoes">
              {profsDoServico.map((p) => (
                <button key={p.id} type="button" className={`opcao ${profId === p.id ? "sel" : ""}`}
                  onClick={() => { setProfId(p.id); setData(null); }}>
                  <strong>{p.nome}</strong><small>{p.especialidade || "Profissional"}</small>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {prof && (
        <section className="passo">
          <h3><span className="n">3</span> Dia</h3>
          <div className="datas" role="group" aria-label="Escolha o dia">
            {dias.map((d) => (
              <button key={d.iso} type="button" disabled={!d.aberto} className={`dia ${data === d.iso ? "sel" : ""}`}
                onClick={() => setData(d.iso)} aria-label={dataLonga(d.iso)}>
                <small>{DIAS_CURTOS[d.dow]}</small><b>{d.iso.slice(8)}</b><small>{MESES[Number(d.iso.slice(5, 7)) - 1]}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {data && prof && (
        <section className="passo">
          <h3><span className="n">4</span> Horário</h3>
          {horarios === null ? <p className="suave">Buscando horários…</p>
            : horarios.length === 0 ? <p className="aviso info">Sem horários livres neste dia com {prof.nome}. Tente outro dia.</p>
            : (
              <div className="horas">
                {horarios.map((h) => (
                  <button key={h} type="button" className={`hora-btn ${inicio === h ? "sel" : ""}`} onClick={() => setInicio(h)}>{hhmm(h)}</button>
                ))}
              </div>
            )}
        </section>
      )}

      {servico && prof && data && inicio !== null && (
        <div className="resumo">
          {erro && <div className="aviso erro" role="alert">{erro}</div>}
          <div className="linha">
            <div>
              <strong>{servico.nome}</strong> com {prof.nome}<br />
              <span className="suave">{dataLonga(data)}, {hhmm(inicio)}–{hhmm(inicio + servico.duracao)} · <b>{brl(servico.preco)}</b></span>
            </div>
            <button className="btn" onClick={confirmar} disabled={enviando}>
              {enviando ? "Confirmando…" : logado ? "Confirmar agendamento" : "Entrar para confirmar"}
            </button>
          </div>
          {!logado && <p className="pequeno suave" style={{ margin: "8px 0 0" }}>Você precisa de uma conta de cliente para finalizar.</p>}
        </div>
      )}
      {erro && !(servico && prof && data && inicio !== null) && <div className="aviso erro" role="alert">{erro}</div>}
    </div>
  );
}
