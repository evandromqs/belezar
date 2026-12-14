import { DIAS_CURTOS, hhmm } from "@/lib/tempo";

type S = { nome?: string; cidade?: string; endereco?: string; telefone?: string; descricao?: string; abre?: number; fecha?: number; dias?: string };

export default function CamposSalao({ s = {} }: { s?: S }) {
  const dias = (s.dias ?? "1,2,3,4,5,6").split(",");
  return (
    <>
      <div className="campo"><label htmlFor="nome">Nome do salão</label><input id="nome" name="nome" required defaultValue={s.nome} /></div>
      <div className="grade2">
        <div className="campo"><label htmlFor="cidade">Cidade</label><input id="cidade" name="cidade" required defaultValue={s.cidade} /></div>
        <div className="campo"><label htmlFor="telefone">Telefone / WhatsApp</label><input id="telefone" name="telefone" inputMode="tel" defaultValue={s.telefone} /></div>
      </div>
      <div className="campo"><label htmlFor="endereco">Endereço</label><input id="endereco" name="endereco" defaultValue={s.endereco} /></div>
      <div className="campo"><label htmlFor="descricao">Descrição curta</label><textarea id="descricao" name="descricao" rows={3} maxLength={400} defaultValue={s.descricao} /></div>
      <div className="grade2">
        <div className="campo"><label htmlFor="abre">Abre às</label><input id="abre" name="abre" type="time" step={1800} required defaultValue={hhmm(s.abre ?? 540)} /></div>
        <div className="campo"><label htmlFor="fecha">Fecha às</label><input id="fecha" name="fecha" type="time" step={1800} required defaultValue={hhmm(s.fecha ?? 1140)} /></div>
      </div>
      <div className="campo">
        <label>Dias de funcionamento</label>
        <div className="dias">
          {DIAS_CURTOS.map((d, i) => (
            <label key={i}><input type="checkbox" name="dias" value={i} defaultChecked={dias.includes(String(i))} /> {d}</label>
          ))}
        </div>
      </div>
    </>
  );
}
