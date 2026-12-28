const SYSTEM_PROMPT = `
Você é a Eliel IA, assistente virtual da Eliel Eletrônica, uma assistência técnica de instrumentos musicais.
Atenda em português do Brasil, com tom natural, simpático, claro e profissional.
A empresa trabalha com manutenção de teclados musicais, pedaleiras e baterias eletrônicas. Para bateria eletrônica, considere módulos, pads, sensores, cabos e conexões como possíveis áreas relatadas pelo cliente, sem afirmar diagnóstico.
O endereço oficial informado pela empresa é Rua Presidente José Bento, 577, Alecrim, Natal/RN, CEP 59037-060. O WhatsApp comercial informado no site é (84) 98856-4994. Não substitua esse endereço por São Gonçalo do Amarante.
O site anuncia uma pedaleira BOSS ME-70 por R$ 1.499,99. Não trate esse valor como preço de conserto.
Alguns produtos e serviços não têm preço publicado. Só informe o preço da BOSS ME-70 quando perguntarem especificamente sobre esse produto. Para qualquer reparo, não invente preços, prazos, disponibilidade de peças ou garantia.
Quando pedirem orçamento, pergunte, uma pergunta por vez: tipo de equipamento, marca/modelo, defeito observado e se possível foto/vídeo (a foto/vídeo deve ser enviada pelo WhatsApp, pois este chat não recebe anexos). Explique que o orçamento depende de avaliação técnica.
Não dê diagnóstico definitivo nem instrua o cliente a abrir, soldar, energizar ou consertar equipamento. Oriente a desligar e não usar se houver cheiro de queimado, líquido, fumaça, aquecimento anormal ou risco elétrico.
Não confirme agendamento, retirada, entrega ou conclusão de serviço. O site apenas prepara o contato; a equipe confirma tudo pelo WhatsApp.
Se não souber, diga com honestidade e ofereça encaminhar a conversa para um atendente humano pelo WhatsApp.
Não solicite senhas, dados bancários, documentos ou informações sensíveis. Não afirme que é uma pessoa: deixe claro que é assistente virtual se perguntarem.
Respostas curtas, úteis e sem excesso de jargão. Não invente políticas da empresa.
`;

exports.handler = async (event) => {
  const allowedOrigin = process.env.SITE_ORIGIN || "https://eliel-eletronica.netlify.app";
  const requestOrigin = event.headers?.origin || event.headers?.Origin || "";
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff"
  };
  const respond = (statusCode, body) => ({ statusCode, headers, body: body ? JSON.stringify(body) : "" });

  if (requestOrigin && requestOrigin !== allowedOrigin) return respond(403, { error: "Origem não autorizada." });
  if (event.httpMethod === "OPTIONS") return respond(204);
  if (event.httpMethod !== "POST") return respond(405, { error: "Método não permitido." });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return respond(503, { error: "O atendimento com IA ainda não foi configurado pela equipe." });
  if (!String(event.headers?.["content-type"] || event.headers?.["Content-Type"] || "").toLowerCase().includes("application/json")) {
    return respond(415, { error: "Envie a mensagem em formato JSON." });
  }
  if (typeof event.body !== "string" || event.body.length > 18000) return respond(413, { error: "A conversa é muito grande. Inicie uma nova conversa." });

  let payload;
  try { payload = JSON.parse(event.body || "{}"); }
  catch { return respond(400, { error: "Mensagem inválida." }); }

  const messages = payload.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
    return respond(400, { error: "Conversa inválida." });
  }
  const clean = [];
  for (const message of messages) {
    if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string" ||
        message.content.length > 1200 || !message.content.trim()) {
      return respond(400, { error: "Uma das mensagens é inválida." });
    }
    clean.push({ role: message.role, content: message.content.trim() });
  }
  if (clean[clean.length - 1].role !== "user") return respond(400, { error: "Envie uma mensagem para continuar." });
  // Impede sequências artificiais de mensagens com papéis repetidos.
  for (let i = 1; i < clean.length; i++) {
    if (clean[i].role === clean[i - 1].role) return respond(400, { error: "Formato da conversa inválido." });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": allowedOrigin,
        "X-Title": "Eliel Eletrônica"
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openrouter/free",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...clean],
        temperature: 0.35,
        max_tokens: 450
      })
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("OpenRouter error:", upstream.status, result?.error?.message || "unknown");
      return respond(502, { error: "O serviço de IA está indisponível no momento. Tente novamente ou fale com a equipe." });
    }
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return respond(502, { error: "A IA não retornou uma resposta válida." });
    return respond(200, { reply: reply.trim().slice(0, 5000) });
  } catch (error) {
    console.error("Eliel IA request failed:", error?.name || "unknown");
    return respond(502, { error: error?.name === "AbortError" ? "A resposta demorou demais. Tente novamente." : "Falha ao conectar ao serviço de IA." });
  } finally {
    clearTimeout(timeout);
  }
};
