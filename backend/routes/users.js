import express from "express";
import bcrypt from "bcryptjs";
import pool from "../db/pool.js";
import { authenticate, authorize } from "./middleware/auth.js";

const router = express.Router();
router.use(authenticate);

router.get("/", authorize("admin"), async (req, res) => {
  try {
    const result = await pool.query("SELECT id, nome, email, perfil, criado_em FROM usuarios ORDER BY nome");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar usuários." });
  }
});

router.post("/", authorize("admin"), async (req, res) => {
  const { nome, email, senha, perfil } = req.body;
  if (!nome || !email || !senha || !perfil) {
    return res.status(400).json({ message: "Nome, email, senha e perfil são obrigatórios." });
  }

  const hash = bcrypt.hashSync(senha, 10);
  try {
    const result = await pool.query(
      "INSERT INTO usuarios (nome, email, senha, perfil) VALUES ($1, $2, $3, $4) RETURNING id, nome, email, perfil, criado_em",
      [nome, email, hash, perfil]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao criar usuário." });
  }
});

router.delete("/:id", authorize("admin"), async (req, res) => {
  try {
    await pool.query("DELETE FROM usuarios WHERE id = $1", [req.params.id]);
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao excluir usuário." });
  }
});

export default router;
