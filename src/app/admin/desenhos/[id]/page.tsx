
"use client";

import { useEffect, useState, FormEvent, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";

type Estudio = {
  id_estudio: number;
  nome: string;
};

type Criador = {
  id_criador: number;
  nome: string;
};

type Desenho = {
  nome: string;
  ano_lancamento: number | null;
  descricao: string | null;
  imagem: string | null;
  video_url: string | null;
  desenho_estudios?: {
    estudios: {
      id_estudio: number;
    };
  }[];
  desenho_criadores?: {
    criadores: {
      id_criador: number;
    };
  }[];
  id_estudio?: number | null;
  id_criador?: number | null;
};

function EditarDesenhoConteudo() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [criadores, setCriadores] = useState<Criador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const [formulario, setFormulario] = useState({
    nome: "",
    ano_lancamento: "",
    descricao: "",
    imagem: "",
    video_url: "",
    ids_estudios: [] as number[],
    ids_criadores: [] as number[],
  });

  useEffect(() => {
    async function carregarDados() {
      try {
        const [respostaDesenho, respostaOpcoes] = await Promise.all([
          fetch(`/api/admin/desenhos/${id}`, {
            credentials: "include",
          }),
          fetch("/api/admin/opcoes", {
            credentials: "include",
          }),
        ]);

        if (
          respostaDesenho.status === 401 ||
          respostaOpcoes.status === 401
        ) {
          router.replace("/admin");
          return;
        }

        const dadosDesenho = await respostaDesenho.json();
        const dadosOpcoes = await respostaOpcoes.json();

        if (!respostaDesenho.ok || !dadosDesenho.sucesso) {
          setMensagem(
            dadosDesenho.mensagem || "Não foi possível carregar o desenho."
          );
          return;
        }

        if (!respostaOpcoes.ok || !dadosOpcoes.sucesso) {
          setMensagem(
            dadosOpcoes.mensagem || "Não foi possível carregar as opções."
          );
          return;
        }

        const desenho: Desenho = dadosDesenho.desenho;

        setEstudios(dadosOpcoes.estudios || []);
        setCriadores(dadosOpcoes.criadores || []);

        const idsEstudios = desenho.desenho_estudios?.length
          ? desenho.desenho_estudios.map(
              (vinculo) => vinculo.estudios.id_estudio
            )
          : desenho.id_estudio
            ? [desenho.id_estudio]
            : [];

        const idsCriadores = desenho.desenho_criadores?.length
          ? desenho.desenho_criadores.map(
              (vinculo) => vinculo.criadores.id_criador
            )
          : desenho.id_criador
            ? [desenho.id_criador]
            : [];

        setFormulario({
          nome: desenho.nome || "",
          ano_lancamento:
            desenho.ano_lancamento == null
              ? ""
              : String(desenho.ano_lancamento),
          descricao: desenho.descricao || "",
          imagem: desenho.imagem || "",
          video_url: desenho.video_url || "",
          ids_estudios: idsEstudios,
          ids_criadores: idsCriadores,
        });
      } catch {
        setMensagem("Não foi possível conectar ao servidor.");
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, [id, router]);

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
    idSelecionado: number,
    marcado: boolean
  ) {
    setFormulario((atual) => ({
      ...atual,
      [campo]: marcado
        ? [...atual[campo], idSelecionado]
        : atual[campo].filter((item) => item !== idSelecionado),
    }));
  }

  async function salvarAlteracoes(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensagem("");

    if (!formulario.nome.trim()) {
      setMensagem("Informe o nome do desenho.");
      return;
    }

    setSalvando(true);

    try {
      const resposta = await fetch(`/api/admin/desenhos/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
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
        setMensagem(
          dados.mensagem || "Não foi possível salvar as alterações."
        );
        return;
      }

      setMensagem("Desenho atualizado com sucesso!");

      setTimeout(() => {
        router.push("/admin/painel");
      }, 1200);
    } catch {
      setMensagem("Erro de conexão ao atualizar o desenho.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <main className="admin-cadastro-page">
        Carregando dados do desenho...
      </main>
    );
  }

  return (
    <main className="admin-cadastro-page">
      <section className="admin-cadastro-card">
        <h1>EDITAR DESENHO</h1>
        <p>STREAMING DESENHOS ANTIGOS</p>

        <form
          className="admin-cadastro-form"
          onSubmit={salvarAlteracoes}
        >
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
            onChange={(e) =>
              atualizarCampo("ano_lancamento", e.target.value)
            }
          />

          <label>Descrição</label>
          <textarea
            value={formulario.descricao}
            onChange={(e) =>
              atualizarCampo("descricao", e.target.value)
            }
            rows={4}
          />

          <label>Imagem (nome do arquivo ou URL)</label>
          <input
            value={formulario.imagem}
            onChange={(e) =>
              atualizarCampo("imagem", e.target.value)
            }
            maxLength={255}
            placeholder="Ex.: tom-e-jerry.png ou https://..."
          />

          <label>Link do vídeo do YouTube</label>
          <input
            value={formulario.video_url}
            onChange={(e) =>
              atualizarCampo("video_url", e.target.value)
            }
            maxLength={255}
            placeholder="https://www.youtube.com/watch?v=..."
          />

          <fieldset>
            <legend>Estúdios</legend>
            <p>Selecione todos os estúdios responsáveis.</p>

            {estudios.length === 0 ? (
              <p>Nenhum estúdio cadastrado.</p>
            ) : (
              estudios.map((estudio) => (
                <label key={estudio.id_estudio}>
                  <input
                    type="checkbox"
                    checked={formulario.ids_estudios.includes(
                      estudio.id_estudio
                    )}
                    onChange={(e) =>
                      atualizarSelecao(
                        "ids_estudios",
                        estudio.id_estudio,
                        e.target.checked
                      )
                    }
                  />
                  {estudio.nome}
                </label>
              ))
            )}
          </fieldset>

          <fieldset>
            <legend>Criadores</legend>
            <p>Selecione todos os criadores envolvidos.</p>

            {criadores.length === 0 ? (
              <p>Nenhum criador cadastrado.</p>
            ) : (
              criadores.map((criador) => (
                <label key={criador.id_criador}>
                  <input
                    type="checkbox"
                    checked={formulario.ids_criadores.includes(
                      criador.id_criador
                    )}
                    onChange={(e) =>
                      atualizarSelecao(
                        "ids_criadores",
                        criador.id_criador,
                        e.target.checked
                      )
                    }
                  />
                  {criador.nome}
                </label>
              ))
            )}
          </fieldset>

          {mensagem && <p role="status">{mensagem}</p>}

          <button type="submit" disabled={salvando}>
            {salvando ? "SALVANDO..." : "SALVAR ALTERAÇÕES"}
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

export default function EditarDesenho() {
  return (
    <Suspense
      fallback={
        <main className="admin-cadastro-page">
          Carregando página de edição...
        </main>
      }
    >
      <EditarDesenhoConteudo />
    </Suspense>
  );
}
