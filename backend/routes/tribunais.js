import express from "express";
import { authenticate } from "./middleware/auth.js";
import { checkTJRSHealth, fetchProcessFromTJRS } from "../services/tjrs.js";

const router = express.Router();
router.use(authenticate);

router.get("/status", async (req, res) => {
  try {
    const status = await checkTJRSHealth();
    res.json({ status: "ok", source: "TJRS", details: status });
  } catch (error) {
    console.error(error);
    res.status(502).json({ message: "Erro ao acessar API do TJRS." });
  }
});

router.get("/process/:numero", async (req, res) => {
  try {
    const processo = await fetchProcessFromTJRS(req.params.numero);
    res.json(processo);
  } catch (error) {
    console.error(error);
    res.status(502).json({ message: "Falha ao consultar processo no TJRS." });
  }
});

export default router;
