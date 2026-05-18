import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Token ausente." });

  const token = authHeader.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token inválido." });
  }
}

export function authorize(requiredPerfil) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Não autorizado." });
    }
    if (req.user.perfil !== requiredPerfil) {
      return res.status(403).json({ message: "Acesso negado." });
    }
    next();
  };
}
