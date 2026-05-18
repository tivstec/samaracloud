import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import pool from "./pool.js";

dotenv.config();

const email = process.env.SEED_ADMIN_EMAIL || "admin@juris.com";
const password = process.env.SEED_ADMIN_PASSWORD || "senha123";
const perfil = process.env.SEED_ADMIN_PERFIL || "admin";
const nome = process.env.SEED_ADMIN_NOME || "Administrador";

async function run() {
  try {
    const hash = bcrypt.hashSync(password, 10);
    await pool.query(
      `INSERT INTO usuarios (nome, email, senha, perfil) VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [nome, email, hash, perfil]
    );
    console.log(`Usuário seed criado: ${email} / ${password}`);
    process.exit(0);
  } catch (error) {
    console.error("Erro ao inserir seed:", error);
    process.exit(1);
  }
}

run();
