
"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

type Estudio = {
  id_estudio: number;
  nome: string;
};

type Criador = {
  id_criador: number;
  nome: string;
};

const formularioInicial = {
  nome: "",
  ano_lancamento: "",
  descricao: "",
  imagem: "",
  video_url: "",
  ids_estudios: [] as number[],
  ids_criadores: [] as number[],
};

export default function NovoDesenho() {
  const router = useRouter();

  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [criadores, setCriadores] = useState<Criador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const [formulario, setFormulario] = useState(formularioInicial);

  useEffect(() => {
    async function carregarOpcoes() {
      try {
        const resposta = await fetch("/api/admin/opcoes", {
          credentials: "include",
        });

        if (resposta.status === 401) {
          router.replace("/admin");
          return;
        }

        const dados = await resposta.json();

        if (!resposta.ok || !dados.sucesso) {
          setMensagem(dados.mensagem || "Erro ao carregar opções.");
          return;
        }

        setEstudios(dados.estudios || []);
        setCriadores(dados.criadores || []);
      } catch {
        setMensagem("Não foi possível conectar ao servidor.");
      } finally {
        setCarregando(false);
      }
    }

    carregarOpcoes();
  }, [router]);

  function atualizarCampo(
    campo: "nome" | "ano_lancamento" | "descricao" | "imagem" | "video_url",
    valor: string
  ) {
    setFormulario((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  }

  function atualizarSelecao(
    campo: "ids_estudios" | "ids_criadores",
    id: number,
    marcado: boolean
  ) {
    setFormulario((atual) => ({
      ...atual,
      [campo]: marcado
        ? [...atual[campo], id]
        : atual[campo].filter((item) => item !== id),
    }));
  }

  async function cadastrarDesenho(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensagem("");

    if (!formulario.nome.trim()) {
      setMensagem("Informe o nome do desenho.");
      return;
    }

    setSalvando(true);

    try {
      const resposta = await fetch("/api/admin/desenhos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...formulario,
          id_estudio: formulario.ids_estudios[0]?.toString() || "",
          id_criador: formulario.ids_criadores[0]?.toString() || "",
        }),
      });

      const dados = await resposta.json();

      if (resposta.status === 401) {
        router.replace("/admin");
        return;
      }

      if (!resposta.ok || !dados.sucesso) {
        setMensagem(dados.mensagem || "Não foi possível cadastrar.");
        return;
      }

      setFormulario({ ...formularioInicial });
      setMensagem("Desenho cadastrado com sucesso! Formulário pronto para novo cadastro.");

      evento.currentTarget.reset();
    } catch {
      setMensagem("Erro de conexão ao cadastrar o desenho.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <main className="admin-cadastro-page">
        Carregando formulário...
      </main>
    );
  }

  return (
    <main className="admin-cadastro-page">
      <section className="admin-cadastro-card">
        <h1>NOVO DESENHO</h1>
        <p>STREAMING DESENHOS ANTIGOS</p>

        <form className="admin-cadastro-form" onSubmit={cadastrarDesenho}>
          <label>Nome do desenho *</label>
          <input
            value={formulario.nome}
            onChange={(e) => atualizarCampo("nome", e.target.value)}
            maxLength={255}
            required
          />

          <label>Ano de lançamento</label>
          <input
            type="number"
            value={formulario.ano_lancamento}
            onChange={(e) => atualizarCampo("ano_lancamento", e.target.value)}
          />

          <label>Descrição</label>
          <textarea
            value={formulario.descricao}
            onChange={(e) => atualizarCampo("descricao", e.target.value)}
            rows={4}
          />

          <label>Imagem (nome do arquivo ou URL)</label>
          <input
            value={formulario.imagem}
            onChange={(e) => atualizarCampo("imagem", e.target.value)}
            maxLength={255}
            placeholder="Ex.: tom-e-jerry.png ou https://..."
          />

          <label>Link do vídeo do YouTube</label>
          <input
            value={formulario.video_url}
            onChange={(e) => atualizarCampo("video_url", e.target.value)}
            maxLength={255}
            placeholder="https://www.youtube.com/watch?v=..."
          />

          <fieldset>
            <legend>Estúdios</legend>
            <p>Selecione um ou mais estúdios responsáveis.</p>

            {estudios.length === 0 ? (
              <p>Nenhum estúdio cadastrado.</p>
            ) : (
              estudios.map((estudio) => (
                <label key={estudio.id_estudio}>
                  <input
                    type="checkbox"
                    checked={formulario.ids_estudios.includes(estudio.id_estudio)}
                    onChange={(e) =>
                      atualizarSelecao("ids_estudios", estudio.id_estudio, e.target.checked)
                    }
                  />
                  {estudio.nome}
                </label>
              ))
            )}
          </fieldset>

          <fieldset>
            <legend>Criadores</legend>
            <p>Selecione um ou mais criadores.</p>

            {criadores.length === 0 ? (
              <p>Nenhum criador cadastrado.</p>
            ) : (
              criadores.map((criador) => (
                <label key={criador.id_criador}>
                  <input
                    type="checkbox"
                    checked={formulario.ids_criadores.includes(criador.id_criador)}
                    onChange={(e) =>
                      atualizarSelecao("ids_criadores", criador.id_criador, e.target.checked)
                    }
                  />
                  {criador.nome}
                </label>
              ))
            )}
          </fieldset>

          {mensagem && <p role="status">{mensagem}</p>}

          <button type="submit" disabled={salvando}>
            {salvando ? "CADASTRANDO..." : "CADASTRAR DESENHO"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/painel")}
          >
            VOLTAR AO PAINEL
          </button>
        </form>
      </section>
    </main>
  );
}
