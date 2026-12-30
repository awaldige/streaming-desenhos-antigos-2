
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    const desenhos = await prisma.desenhos.findMany({
      orderBy: { nome: "asc" },
      select: {
        id_desenho: true,
        nome: true,
        ano_lancamento: true,
        descricao: true,
        imagem: true,

        desenho_estudios: {
          select: {
            estudios: {
              select: {
                id_estudio: true,
                nome: true,
              },
            },
          },
        },

        desenho_criadores: {
          select: {
            criadores: {
              select: {
                id_criador: true,
                nome: true,
              },
            },
          },
        },
      },
    });

    const catalogo = desenhos.map((desenho) => ({
      ...desenho,

      estudios: desenho.desenho_estudios.map(
        (vinculo) => vinculo.estudios
      ),

      criadores: desenho.desenho_criadores.map(
        (vinculo) => vinculo.criadores
      ),
    }));

    return NextResponse.json({
      sucesso: true,
      total: catalogo.length,
      desenhos: catalogo,
    });
  } catch (error) {
    console.error("Erro ao consultar desenhos:", error);

    return NextResponse.json(
      {
        sucesso: false,
        mensagem: "Não foi possível carregar o catálogo.",
      },
      { status: 500 }
    );
  }
}
