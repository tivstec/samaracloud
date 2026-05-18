import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import pool from "../db/pool.js";
import { authenticate } from "./middleware/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

router.post("/register", async (req, res) => {
  const { nome, email, senha, perfil } = req.body;
  if (!nome || !email || !senha || !perfil) {
    return res.status(400).json({ message: "Nome, email, senha e perfil são obrigatórios." });
  }

  const hash = bcrypt.hashSync(senha, 10);

  try {
    const result = await pool.query(
      "INSERT INTO usuarios (nome, email, senha, perfil) VALUES ($1, $2, $3, $4) RETURNING id, nome, email, perfil",
      [nome, email, hash, perfil]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao cadastrar usuário." });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email e senha são obrigatórios." });
  }

  try {
    const result = await pool.query("SELECT id, nome, email, perfil, senha FROM usuarios WHERE email = $1", [email]);
    const user = result.rows[0];

    if (!user || !bcrypt.compareSync(password, user.senha)) {
      return res.status(401).json({ message: "Credenciais inválidas." });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, perfil: user.perfil }, JWT_SECRET, {
      expiresIn: "8h",
    });

    res.json({ token, user: { id: user.id, nome: user.nome, email: user.email, perfil: user.perfil } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro no servidor." });
  }
});

router.get("/me", authenticate, async (req, res) => {
  try {
    const result = await pool.query("SELECT id, nome, email, perfil FROM usuarios WHERE id = $1", [req.user.userId]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar usuário." });
  }
});

export default router;
