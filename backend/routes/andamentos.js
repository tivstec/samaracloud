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

router.get("/:processoId", async (req, res) => {
  try {
    if (!(await verifyProcessAccess(req.params.processoId, req.user))) {
      return res.status(403).json({ message: "Acesso negado." });
    }
    const result = await pool.query(
      "SELECT id, descricao, data_movimentacao, origem FROM andamentos WHERE processo_id = $1 ORDER BY data_movimentacao DESC",
      [req.params.processoId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar andamentos." });
  }
});

router.post("/:processoId", async (req, res) => {
  const { descricao, data_movimentacao, origem } = req.body;
  try {
    if (!(await verifyProcessAccess(req.params.processoId, req.user))) {
      return res.status(403).json({ message: "Acesso negado." });
    }
    const result = await pool.query(
      `INSERT INTO andamentos (processo_id, descricao, data_movimentacao, origem)
       VALUES ($1, $2, $3, $4)
       RETURNING id, descricao, data_movimentacao, origem`,
      [req.params.processoId, descricao, data_movimentacao, origem]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao adicionar andamento." });
  }
});

export default router;
