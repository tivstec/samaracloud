import express from "express";
import pool from "../db/pool.js";
import { authenticate, authorize } from "./middleware/auth.js";

const router = express.Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  try {
    const query = req.user.perfil === "admin"
      ? "SELECT id, nome, tipo, email, telefone FROM clientes ORDER BY nome"
      : "SELECT id, nome, tipo, email, telefone FROM clientes WHERE created_by = $1 ORDER BY nome";
    const values = req.user.perfil === "admin" ? [] : [req.user.userId];
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar clientes." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const params = [req.params.id];
    let clause = "";
    if (req.user.perfil !== "admin") {
      clause = "AND created_by = $2";
      params.push(req.user.userId);
    }
    const result = await pool.query(
      `SELECT id, nome, tipo, email, telefone FROM clientes WHERE id = $1 ${clause}`,
      params
    );
    if (!result.rows.length) return res.status(404).json({ message: "Cliente não encontrado." });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar cliente." });
  }
});

router.post("/", async (req, res) => {
  const { nome, tipo, email, telefone } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO clientes (nome, tipo, email, telefone, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING id, nome, tipo, email, telefone",
      [nome, tipo, email, telefone, req.user.userId]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao criar cliente." });
  }
});

router.put("/:id", async (req, res) => {
  const { nome, tipo, email, telefone } = req.body;
  try {
    const params = [nome, tipo, email, telefone, req.params.id];
    let clause = "";
    if (req.user.perfil !== "admin") {
      clause = "AND created_by = $6";
      params.push(req.user.userId);
    }
    const result = await pool.query(
      `UPDATE clientes SET nome = $1, tipo = $2, email = $3, telefone = $4
       WHERE id = $5 ${clause} RETURNING id, nome, tipo, email, telefone`,
      params
    );
    if (!result.rows.length) return res.status(404).json({ message: "Cliente não encontrado ou sem permissão." });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar cliente." });
  }
});

router.delete("/:id", authorize("admin"), async (req, res) => {
  try {
    await pool.query("DELETE FROM clientes WHERE id = $1", [req.params.id]);
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao excluir cliente." });
  }
});

export default router;
