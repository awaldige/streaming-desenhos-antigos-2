import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../lib/prisma";
import {
  criarSessaoAdmin,
  criarSessaoAssinante,
} from "../../../../lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const login =
      typeof body.login === "string" ? body.login.trim() : "";
    const senha =
      typeof body.senha === "string" ? body.senha : "";

    if (!login || !senha || login.length > 50 || senha.length > 200) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Login ou senha inválidos." },
        { status: 400 }
      );
    }

    const usuario = await prisma.usuarios.findUnique({
      where: { login },
      select: {
        id_usuario: true,
        senha: true,
        nivel: true,
      },
    });

    if (
      !usuario ||
      (usuario.nivel !== "assinante" && usuario.nivel !== "admin")
    ) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Login ou senha inválidos." },
        { status: 401 }
      );
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Login ou senha inválidos." },
        { status: 401 }
      );
    }

    if (usuario.nivel === "admin") {
      await criarSessaoAdmin(usuario.id_usuario);
    } else {
      await criarSessaoAssinante(usuario.id_usuario);
    }

    return NextResponse.json({
      sucesso: true,
      mensagem: "Login realizado com sucesso.",
      nivel: usuario.nivel,
    });
  } catch (error) {
    console.error("Erro no login:", error);

    return NextResponse.json(
      {
        sucesso: false,
        mensagem: "Não foi possível realizar o login.",
      },
      { status: 500 }
    );
  }
}
