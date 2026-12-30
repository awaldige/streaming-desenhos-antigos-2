
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { verificarSessaoAdmin } from "../../../../lib/auth";

async function adminAutorizado() {
  const sessao = await verificarSessaoAdmin();

  if (!sessao) return false;

  const usuario = await prisma.usuarios.findUnique({
    where: { id_usuario: sessao.userId },
    select: { nivel: true },
  });

  return usuario?.nivel === "admin";
}

function obterIds(valor: unknown): number[] | null {
  if (valor === undefined || valor === null || valor === "") {
    return [];
  }

  const valores = Array.isArray(valor) ? valor : [valor];
  const ids = valores.map(Number);

  if (
    ids.some((id) => !Number.isInteger(id) || id <= 0)
  ) {
    return null;
  }

  return [...new Set(ids)];
}

async function validarRelacionamentos(
  idsEstudios: number[],
  idsCriadores: number[]
) {
  const [totalEstudios, totalCriadores] = await Promise.all([
    prisma.estudios.count({
      where: { id_estudio: { in: idsEstudios } },
    }),
    prisma.criadores.count({
      where: { id_criador: { in: idsCriadores } },
    }),
  ]);

  return (
    totalEstudios === idsEstudios.length &&
    totalCriadores === idsCriadores.length
  );
}

const incluirRelacionamentos = {
  estudios: { select: { nome: true } },
  criadores: { select: { nome: true } },
  desenho_estudios: {
    include: {
      estudios: {
        select: { id_estudio: true, nome: true },
      },
    },
  },
  desenho_criadores: {
    include: {
      criadores: {
        select: { id_criador: true, nome: true },
      },
    },
  },
};

export async function GET() {
  try {
    if (!(await adminAutorizado())) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    const desenhos = await prisma.desenhos.findMany({
      orderBy: { nome: "asc" },
      include: incluirRelacionamentos,
    });

    return NextResponse.json({ sucesso: true, desenhos });
  } catch (error) {
    console.error("Erro ao listar desenhos:", error);

    return NextResponse.json(
      { sucesso: false, mensagem: "Erro ao carregar desenhos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await adminAutorizado())) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Acesso não autorizado." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const nome =
      typeof body.nome === "string" ? body.nome.trim() : "";

    if (!nome || nome.length > 255) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Informe um nome válido." },
        { status: 400 }
      );
    }

    const ano =
      body.ano_lancamento === "" || body.ano_lancamento == null
        ? null
        : Number(body.ano_lancamento);

    if (
      ano !== null &&
      (!Number.isInteger(ano) || ano < -32768 || ano > 32767)
    ) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Ano de lançamento inválido." },
        { status: 400 }
      );
    }

    const descricao =
      typeof body.descricao === "string" && body.descricao.trim()
        ? body.descricao.trim()
        : null;

    const imagem =
      typeof body.imagem === "string" && body.imagem.trim()
        ? body.imagem.trim()
        : null;

    const video_url =
      typeof body.video_url === "string" && body.video_url.trim()
        ? body.video_url.trim()
        : null;

    if (
      (imagem !== null && imagem.length > 255) ||
      (video_url !== null && video_url.length > 255)
    ) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Imagem ou vídeo excede 255 caracteres." },
        { status: 400 }
      );
    }

    const idsEstudios = obterIds(
      body.ids_estudios ?? body.id_estudio
    );

    const idsCriadores = obterIds(
      body.ids_criadores ?? body.id_criador
    );

    if (idsEstudios === null || idsCriadores === null) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Estúdio ou criador inválido." },
        { status: 400 }
      );
    }

    const relacionamentosValidos = await validarRelacionamentos(
      idsEstudios,
      idsCriadores
    );

    if (!relacionamentosValidos) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Um ou mais estúdios ou criadores não existem." },
        { status: 400 }
      );
    }

    const desenho = await prisma.$transaction(async (tx) => {
      const novoDesenho = await tx.desenhos.create({
        data: {
          nome,
          ano_lancamento: ano,
          descricao,
          imagem,
          video_url,

          // Compatibilidade temporária com o modelo antigo.
          id_estudio: idsEstudios[0] ?? null,
          id_criador: idsCriadores[0] ?? null,
        },
      });

      if (idsEstudios.length > 0) {
        await tx.desenho_estudio.createMany({
          data: idsEstudios.map((id_estudio) => ({
            id_desenho: novoDesenho.id_desenho,
            id_estudio,
          })),
        });
      }

      if (idsCriadores.length > 0) {
        await tx.desenho_criador.createMany({
          data: idsCriadores.map((id_criador) => ({
            id_desenho: novoDesenho.id_desenho,
            id_criador,
          })),
        });
      }

      return tx.desenhos.findUniqueOrThrow({
        where: { id_desenho: novoDesenho.id_desenho },
        include: incluirRelacionamentos,
      });
    });

    return NextResponse.json(
      {
        sucesso: true,
        mensagem: "Desenho cadastrado com sucesso.",
        desenho,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao cadastrar desenho:", error);

    return NextResponse.json(
      {
        sucesso: false,
        mensagem: "Não foi possível cadastrar o desenho. Confira os dados informados.",
      },
      { status: 500 }
    );
  }
}
