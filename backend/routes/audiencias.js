import express from "express";
import pool from "../db/pool.js";
import { authenticate } from "./middleware/auth.js";

const router = express.Router({ mergeParams: true });
router.use(authenticate);

const verifyProcessAccess = async (processoId, user) => {
  if (user.perfil === "admin") return true;
  const result = await pool.query(
    "SELECT 1 FROM processos WHERE id = $1 AND created_by = $2",
    [processoId, user.userId]
  );
  return result.rows.length > 0;
};

router.get("/", async (req, res) => {
  try {
    const values = [];
    const ownerFilter = req.user.perfil !== "admin" ? "WHERE p.created_by = $1" : "";
    if (req.user.perfil !== "admin") {
      values.push(req.user.userId);
    }
    const result = await pool.query(
      `SELECT a.id, a.data_hora, a.local, a.observacoes, p.numero AS processo, c.nome AS cliente
       FROM audiencias a
       LEFT JOIN processos p ON p.id = a.processo_id
       LEFT JOIN clientes c ON c.id = p.cliente_id
       ${ownerFilter}
       ORDER BY a.data_hora ASC`,
      values
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar audiências." });
  }
});

router.get("/:processoId", async (req, res) => {
  try {
    if (!(await verifyProcessAccess(req.params.processoId, req.user))) {
      return res.status(403).json({ message: "Acesso negado." });
    }
    const result = await pool.query(
      "SELECT id, data_hora, local, observacoes FROM audiencias WHERE processo_id = $1 ORDER BY data_hora DESC",
      [req.params.processoId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar audiências." });
  }
});

router.post("/:processoId", async (req, res) => {
  const { data_hora, local, observacoes } = req.body;
  try {
    if (!(await verifyProcessAccess(req.params.processoId, req.user))) {
      return res.status(403).json({ message: "Acesso negado." });
    }
    const result = await pool.query(
      `INSERT INTO audiencias (processo_id, data_hora, local, observacoes)
       VALUES ($1, $2, $3, $4)
       RETURNING id, data_hora, local, observacoes`,
      [req.params.processoId, data_hora, local, observacoes]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao criar audiência." });
  }
});

export default router;
