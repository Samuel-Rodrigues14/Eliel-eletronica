(() => {
  const $ = (id) => document.getElementById(id);
  const panel = $("eliel-chat-panel");
  const toggle = $("eliel-chat-toggle");
  const close = $("eliel-chat-close");
  const form = $("eliel-chat-form");
  const input = $("eliel-chat-input");
  const messagesEl = $("eliel-chat-messages");
  const send = $("eliel-chat-send");
  const status = $("eliel-chat-status");
  const whatsapp = $("eliel-chat-whatsapp");
  if (!panel || !toggle || !close || !form || !input || !messagesEl || !send || !status || !whatsapp) return;

  const history = [];
  const addMessage = (text, who, extraClass = "") => {
    const node = document.createElement("div");
    node.className = `eliel-chat-message ${who} ${extraClass}`.trim();
    node.textContent = text;
    messagesEl.appendChild(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return node;
  };
  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus(); else toggle.focus();
  };
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });

  const updateWhatsApp = () => {
    const transcript = history.slice(-8).map((m) =>
      `${m.role === "user" ? "Cliente" : "Eliel IA"}: ${m.content}`
    ).join("\n");
    const message = "Olá! Vim pelo atendimento virtual da Eliel Eletrônica e gostaria de continuar com um atendente.\n\n" + transcript;
    whatsapp.href = "https://wa.me/5584988564994?text=" + encodeURIComponent(message);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || send.disabled) return;
    if (text.length > 1200) {
      status.textContent = "Sua mensagem deve ter até 1.200 caracteres.";
      return;
    }
    addMessage(text, "user");
    history.push({ role: "user", content: text });
    input.value = "";
    send.disabled = true;
    input.disabled = true;
    status.textContent = "Eliel IA está respondendo…";
    const pending = addMessage("Só um instante…", "bot", "pending");
    try {
      const response = await fetch("/.netlify/functions/eliel-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível obter uma resposta.");
      if (typeof data.reply !== "string" || !data.reply.trim()) throw new Error("A IA não retornou uma resposta.");
      pending.remove();
      addMessage(data.reply, "bot");
      history.push({ role: "assistant", content: data.reply });
      updateWhatsApp();
      status.textContent = "Atendimento virtual";
    } catch (error) {
      pending.remove();
      // Remove a última mensagem do histórico para permitir tentar novamente sem quebrar a sequência.
      if (history[history.length - 1]?.role === "user") history.pop();
      input.value = text;
      addMessage(error.message || "Desculpe, não consegui responder agora. Tente novamente ou fale com nossa equipe pelo WhatsApp.", "bot");
      status.textContent = "Não foi possível responder";
    } finally {
      send.disabled = false;
      input.disabled = false;
      input.focus();
    }
  });
  updateWhatsApp();
})();
