import { exigirUsuario, salaoDoDono } from "@/lib/auth";
import FormAcao from "@/components/FormAcao";
import CamposSalao from "@/components/CamposSalao";
import { atualizarSalao } from "../../actions";

export default async function Config() {
  const u = await exigirUsuario("dono", "/painel");
  const s = (await salaoDoDono(u.id))!;
  return (
    <div className="cartao" style={{ maxWidth: 680 }}>
      <FormAcao action={atualizarSalao} rotulo="Salvar alterações">
        <CamposSalao s={s} />
      </FormAcao>
    </div>
  );
}
