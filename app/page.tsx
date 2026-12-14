import Link from "next/link";
import ListaEspera from "@/components/ListaEspera";
import { um } from "@/lib/db";
import CtaFixo from "@/components/CtaFixo";
import "./home.css";

export const dynamic = "force-dynamic";
const VAGAS = 10;

// Mock da agenda do hero: 1 hora = 64px, grade começa às 09:00.
const PX_HORA = 64;
const COLUNAS = [
  { nome: "Camila", itens: [
    { ini: 540, dur: 60, nome: "Corte feminino", preco: "R$ 90" },
    { ini: 630, dur: 90, nome: "Coloração", preco: "R$ 180" },
    { ini: 720, dur: 45, nome: "Escova", preco: "R$ 60", novo: true },
  ] },
  { nome: "Dani", itens: [
    { ini: 570, dur: 45, nome: "Manicure", preco: "R$ 40" },
    { ini: 660, dur: 60, nome: "Esmaltação em gel", preco: "R$ 70" },
  ] },
  { nome: "Rafa", itens: [
    { ini: 600, dur: 30, nome: "Barba", preco: "R$ 35" },
    { ini: 690, dur: 45, nome: "Corte masculino", preco: "R$ 60" },
  ] },
];
const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const duracao = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`);

export default async function Home() {
  const ocupadas = Math.min(VAGAS, (await um("SELECT COUNT(*) AS n FROM saloes WHERE fundador = 1"))!.n as number);
  const restantes = VAGAS - ocupadas;
  const espera = (await um("SELECT COUNT(*) AS n FROM lista_espera"))!.n as number;

  return (
    <div className="home">
      <CtaFixo vagas={restantes} />
      {/* HERO */}
      <section className="h-hero">
        <div className="container h-hero-grade">
          <div className="h-hero-texto">
            <a href="#plano" className="h-selo">
              <b>Plano Fundador</b>
              <span>{restantes > 0 ? `${restantes} de ${VAGAS} vagas abertas` : "vagas esgotadas, entre na lista"}</span>
            </a>
            <h1>Seu salão com a agenda cheia, sem responder mensagem.</h1>
            <p className="h-lead">
              O cliente escolhe o serviço, a profissional e um horário que está mesmo livre. Você abre o painel e vê o dia
              de cada uma da equipe.
            </p>
            <div className="h-acoes">
              <Link href="/cadastro?tipo=dono" className="btn grande">Cadastrar meu salão</Link>
              <Link href="/saloes" className="btn sec grande">Quero agendar um horário</Link>
            </div>
            <p className="h-nota">30 dias grátis. Depois R$ 39 por mês, preço travado por 12 meses.</p>
          </div>

          <figure className="h-agenda" aria-label="Exemplo da agenda de um salão com três profissionais">
            <figcaption className="h-agenda-topo">
              <span>Agenda de hoje</span>
              <span className="h-agenda-dia">Studio Marina</span>
            </figcaption>
            <div className="h-grade" aria-hidden="true">
              <div className="h-horas">
                {[9, 10, 11, 12, 13].map((h) => <span key={h} style={{ top: (h - 9) * PX_HORA }}>{String(h).padStart(2, "0")}:00</span>)}
              </div>
              {COLUNAS.map((c) => (
                <div key={c.nome} className="h-coluna">
                  <div className="h-prof">{c.nome}</div>
                  <div className="h-trilho" style={{ height: 4 * PX_HORA }}>
                    {c.itens.map((i) => (
                      <div key={i.ini} className={`h-bloco ${i.novo ? "novo" : ""}`}
                        style={{ top: ((i.ini - 540) / 60) * PX_HORA, height: (i.dur / 60) * PX_HORA - 3 }}>
                        <b>{i.novo ? `Novo: ${i.nome}` : i.nome}</b>
                        {i.dur > 30 && <span>{hh(i.ini)} · {duracao(i.dur)} · {i.preco}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </figure>
        </div>
      </section>

      {/* FATOS */}
      <section className="h-fatos" aria-label="Resumo do Plano Fundador">
        <div className="container h-fatos-lista">
          <div><b>30 dias</b><span>de teste grátis, sem cartão</span></div>
          <div><b>R$ 39/mês</b><span>depois do teste</span></div>
          <div><b>12 meses</b><span>com o preço travado</span></div>
          <div><b>10 salões</b><span>nas vagas de fundador</span></div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="h-secao" id="como">
        <div className="container">
          <header className="h-cabeca">
            <h2>Do clique à cadeira, em quatro escolhas.</h2>
            <p>Sem aplicativo para baixar e sem horário marcado em dobro. O horário que aparece na tela é o que está livre.</p>
          </header>
          <ol className="h-passos">
            <li>
              <span className="h-num">1</span>
              <h3>Salão</h3>
              <p>Busca por nome ou cidade e abre a página do salão.</p>
              <div className="h-mini"><b>Studio Marina</b><span>São Paulo · a partir de R$ 35</span></div>
            </li>
            <li>
              <span className="h-num">2</span>
              <h3>Serviço</h3>
              <p>Preço e duração à vista antes de decidir.</p>
              <div className="h-mini"><b>Corte feminino</b><span>1h · R$ 90,00</span></div>
            </li>
            <li>
              <span className="h-num">3</span>
              <h3>Profissional</h3>
              <p>Só aparece quem realiza aquele serviço.</p>
              <div className="h-mini"><b>Camila</b><span>Cabeleireira</span></div>
            </li>
            <li>
              <span className="h-num">4</span>
              <h3>Dia e horário</h3>
              <p>Horários ocupados saem da lista na hora.</p>
              <div className="h-chips" aria-hidden="true">
                <i>09:00</i><i className="x">09:30</i><i className="x">10:00</i><i>10:30</i><i className="sel">11:00</i><i>11:30</i>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* PARA DONOS */}
      <section className="h-secao h-donos">
        <div className="container h-donos-grade">
          <div>
            <h2>Para quem cuida do salão.</h2>
            <p className="h-lead2">
              Cadastre horário de funcionamento, serviços e equipe em poucos minutos. Cada profissional atende só o que faz,
              e a página de agendamento já nasce pronta para o Instagram e o WhatsApp.
            </p>
            <ul className="h-lista">
              <li>Agenda do dia por profissional, com o contato do cliente</li>
              <li>Cancelamento libera o horário no mesmo instante</li>
              <li>Desative um serviço ou uma profissional sem perder o histórico</li>
              <li>Funciona no celular do cliente e no seu</li>
            </ul>
          </div>
          <div className="h-tabela" role="table" aria-label="Exemplo de serviços cadastrados">
            <div className="h-tabela-cab" role="row"><span>Serviço</span><span>Duração</span><span>Preço</span></div>
            {[
              ["Corte feminino", "1h", "R$ 90,00"],
              ["Escova", "45 min", "R$ 60,00"],
              ["Coloração", "2h", "R$ 180,00"],
              ["Manicure", "45 min", "R$ 40,00"],
              ["Barba", "30 min", "R$ 35,00"],
            ].map(([n, d, p]) => (
              <div className="h-tabela-lin" role="row" key={n}><span>{n}</span><span>{d}</span><b>{p}</b></div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANO FUNDADOR */}
      <section className="h-plano" id="plano">
        <div className="container h-plano-grade">
          <div className="h-plano-texto">
            <span className="h-selo escuro"><b>Plano Fundador</b><span>{ocupadas} de {VAGAS} vagas preenchidas</span></span>
            <h2>Os 10 primeiros salões entram com preço de fundador.</h2>
            <p className="h-preco"><b>R$ 39</b><span>por mês, depois de 30 dias grátis</span></p>

            <div className="h-vagas" role="img" aria-label={`${ocupadas} de ${VAGAS} vagas preenchidas`}>
              {Array.from({ length: VAGAS }, (_, i) => <i key={i} className={i < ocupadas ? "cheia" : ""} />)}
            </div>
            <p className="h-vagas-txt">
              {restantes > 0 ? `${restantes} ${restantes === 1 ? "vaga aberta" : "vagas abertas"}` : "Todas as vagas foram preenchidas"}
              {espera > 0 ? ` · ${espera} ${espera === 1 ? "salão aguarda" : "salões aguardam"} na lista` : ""}
            </p>

            <ol className="h-linha-tempo">
              <li><b>Dia 0</b><span>Você cadastra o salão e começa a receber agendamentos.</span></li>
              <li><b>Dia 30</b><span>Termina o teste. Passa a valer R$ 39 por mês.</span></li>
              <li><b>Mês 12</b><span>O valor ficou o mesmo durante todo o primeiro ano.</span></li>
            </ol>

            {restantes > 0 && <Link href="/cadastro?tipo=dono" className="btn ouro grande">Garantir minha vaga agora</Link>}
          </div>

          <div className="h-espera" id="lista-espera">
            <h3>Lista de espera</h3>
            <p>
              {restantes > 0
                ? "Prefere reservar com calma? Deixe seus dados e falamos com você."
                : "As 10 vagas já foram preenchidas. Entre na lista para ser avisado quando abrir uma."}
            </p>
            <ListaEspera />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="h-secao">
        <div className="container h-faq">
          <h2>Perguntas frequentes</h2>
          <div>
            <details><summary>Como funciona o Plano Fundador?</summary><p>Os 10 primeiros salões usam o Belezar de graça por 30 dias. Depois pagam R$ 39 por mês, e esse valor fica travado por 12 meses, mesmo que o preço geral mude.</p></details>
            <details><summary>Preciso informar cartão para começar?</summary><p>Não. Você cadastra o salão e já recebe agendamentos. Antes de o teste acabar, combinamos a forma de pagamento com você.</p></details>
            <details><summary>O cliente precisa criar conta?</summary><p>Sim, uma conta rápida com e-mail e senha. É assim que ele vê os próprios horários e cancela quando precisar.</p></details>
            <details><summary>E se eu quiser sair?</summary><p>Não há fidelidade durante o teste. Cancele quando quiser.</p></details>
          </div>
        </div>
      </section>
    </div>
  );
}
