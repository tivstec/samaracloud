import express from "express";
import pool from "../db/pool.js";
import { authenticate, authorize } from "./middleware/auth.js";

const router = express.Router();
router.use(authenticate);

const buildOwnershipFilter = (req, values, conditions, alias = "p") => {
  if (req.user.perfil !== "admin") {
    values.push(req.user.userId);
    conditions.push(`${alias}.created_by = $${values.length}`);
  }
};

router.get("/", async (req, res) => {
  const { status, cliente_id, area } = req.query;
  const conditions = [];
  const values = [];

  if (status) {
    values.push(status);
    conditions.push(`p.status = $${values.length}`);
  }
  if (cliente_id) {
    values.push(cliente_id);
    conditions.push(`p.cliente_id = $${values.length}`);
  }
  if (area) {
    values.push(area);
    conditions.push(`p.area = $${values.length}`);
  }

  buildOwnershipFilter(req, values, conditions, "p");
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const result = await pool.query(
      `SELECT p.id, p.numero, p.assunto, p.area, p.fase, p.status, p.prazo_final, p.prioridade, c.nome AS cliente
       FROM processos p
       LEFT JOIN clientes c ON c.id = p.cliente_id
       ${where}
       ORDER BY p.prazo_final ASC`,
      values
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar processos." });
  }
});

router.get("/alerts", async (req, res) => {
  try {
    const values = [];
    const ownerFilter = req.user.perfil !== "admin" ? `WHERE p.created_by = $1` : "";
    if (req.user.perfil !== "admin") {
      values.push(req.user.userId);
    }

    const result = await pool.query(
      `SELECT p.id,
          p.numero,
          p.status,
          p.prioridade,
          p.prazo_final,
          c.nome AS cliente,
          CASE
            WHEN p.prazo_final < CURRENT_DATE THEN 'atrasado'
            WHEN p.prazo_final <= CURRENT_DATE + INTERVAL '7 days' THEN 'proximo'
            ELSE 'normal'
          END AS alerta,
          GREATEST(0, DATE_PART('day', p.prazo_final - CURRENT_DATE)) AS dias_restantes
       FROM processos p
       LEFT JOIN clientes c ON c.id = p.cliente_id
       ${ownerFilter}
       ORDER BY alerta DESC, p.prioridade DESC, p.prazo_final ASC
       LIMIT 10`,
      values
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao carregar alertas de prazos." });
  }
});

router.get("/kpis", async (req, res) => {
  try {
    if (req.user.perfil === "admin") {
      const totals = await pool.query(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'aberto') AS abertos,
           COUNT(*) FILTER (WHERE prioridade = 'alta') AS alta_prioridade,
           COUNT(*) FILTER (WHERE prazo_final < CURRENT_DATE) AS atrasados
         FROM processos`
      );
      return res.json(totals.rows[0]);
    }

    const totals = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'aberto') AS abertos,
         COUNT(*) FILTER (WHERE prioridade = 'alta') AS alta_prioridade,
         COUNT(*) FILTER (WHERE prazo_final < CURRENT_DATE) AS atrasados
       FROM processos
       WHERE created_by = $1`,
      [req.user.userId]
    );
    res.json(totals.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao carregar KPIs." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const params = [req.params.id];
    let ownershipClause = "";
    if (req.user.perfil !== "admin") {
      ownershipClause = "AND p.created_by = $2";
      params.push(req.user.userId);
    }
    const result = await pool.query(
      `SELECT p.id, p.numero, p.assunto, p.area, p.fase, p.status, p.prazo_final, p.prioridade, c.nome AS cliente
       FROM processos p
       LEFT JOIN clientes c ON c.id = p.cliente_id
       WHERE p.id = $1 ${ownershipClause}`,
      params
    );
    if (!result.rows.length) return res.status(404).json({ message: "Processo não encontrado." });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar processo." });
  }
});

router.post("/", async (req, res) => {
  const { numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO processos (numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade`,
      [numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade, req.user.userId]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao criar processo." });
  }
});

router.put("/:id", async (req, res) => {
  const { numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade } = req.body;
  try {
    const params = [numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade, req.params.id];
    let ownershipClause = "";
    if (req.user.perfil !== "admin") {
      ownershipClause = "AND created_by = $10";
      params.push(req.user.userId);
    }
    const result = await pool.query(
      `UPDATE processos SET numero = $1, assunto = $2, area = $3, fase = $4, status = $5, prazo_final = $6, cliente_id = $7, prioridade = $8
       WHERE id = $9 ${ownershipClause} RETURNING id, numero, assunto, area, fase, status, prazo_final, cliente_id, prioridade`,
      params
    );
    if (!result.rows.length) return res.status(404).json({ message: "Processo não encontrado ou sem permissão." });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar processo." });
  }
});

router.delete("/:id", authorize("admin"), async (req, res) => {
  try {
    await pool.query("DELETE FROM processos WHERE id = $1", [req.params.id]);
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao excluir processo." });
  }
});

router.get("/:id/andamentos", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, descricao, data_movimentacao, origem FROM andamentos WHERE processo_id = $1 ORDER BY data_movimentacao DESC",
      [req.params.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar andamentos." });
  }
});

router.post("/:id/andamentos", async (req, res) => {
  const { descricao, data_movimentacao, origem } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO andamentos (processo_id, descricao, data_movimentacao, origem)
       VALUES ($1, $2, $3, $4)
       RETURNING id, descricao, data_movimentacao, origem`,
      [req.params.id, descricao, data_movimentacao, origem]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao adicionar andamento." });
  }
});

export default router;
