import axios from "axios";

const client = axios.create({
  baseURL: process.env.TRIBUNAL_API_URL,
  timeout: 10000,
  headers: {
    Authorization: process.env.TRIBUNAL_API_TOKEN ? `Bearer ${process.env.TRIBUNAL_API_TOKEN}` : "",
    "Content-Type": "application/json",
  },
});

export async function checkTJRSHealth() {
  if (!process.env.TRIBUNAL_API_URL) {
    return { available: false, message: "TRIBUNAL_API_URL não configurado." };
  }

  try {
    await client.get("/status");
    return { available: true };
  } catch (error) {
    return { available: false, error: error.message };
  }
}

export async function fetchProcessFromTJRS(numero) {
  if (!process.env.TRIBUNAL_API_URL) {
    return {
      numero,
      origem: "TJRS",
      status: "indisponível",
      mensagem: "API do TJRS não configurada.",
    };
  }

  try {
    const response = await client.get(`/process/${encodeURIComponent(numero)}`);
    return response.data;
  } catch (error) {
    console.error(error);
    return {
      numero,
      origem: "TJRS",
      status: "erro",
      mensagem: error.message,
    };
  }
}
