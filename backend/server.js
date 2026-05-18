import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import clientRoutes from "./routes/clients.js";
import processRoutes from "./routes/processes.js";
import tribunalRoutes from "./routes/tribunais.js";
import andamentoRoutes from "./routes/andamentos.js";
import audienciaRoutes from "./routes/audiencias.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/processes", processRoutes);
app.use("/api/tribunal", tribunalRoutes);
app.use("/api/andamentos", andamentoRoutes);
app.use("/api/audiencias", audienciaRoutes);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
