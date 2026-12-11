const chat = document.getElementById("chat");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = `bubble ${type}`;
  div.textContent = text;
  chat.appendChild(div);
}

function getHelpReply(q) {
  q = q.toLowerCase();

  if (q.includes("wifi") || q.includes("internet"))
    return "Check Wi-Fi and restart your router.";
  if (q.includes("slow"))
    return "Restart your computer and close unused apps.";
  if (q.includes("password") || q.includes("login"))
    return "Check your username and reset your password.";
  if (q.includes("printer"))
    return "Check printer power, paper and connection.";
  if (q.includes("virus"))
    return "Run an antivirus scan.";

  return "Please create a support ticket for further help.";
}

chatForm.addEventListener("submit", e => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (q) {
    addMessage(q, "user");
    addMessage(getHelpReply(q), "bot");
    chatInput.value = "";
  }
});

document.querySelectorAll("[data-question]").forEach(btn =>
  btn.addEventListener("click", () => {
    addMessage(btn.dataset.question, "user");
    addMessage(getHelpReply(btn.dataset.question), "bot");
  })
);

const ticketForm = document.getElementById("ticket-form");
const ticketMessage = document.getElementById("ticket-message");
const ticketsBox = document.getElementById("tickets");

async function loadTickets() {
  try {
    const res = await fetch("/api/tickets");
    const tickets = await res.json();

    ticketsBox.innerHTML = "";

    tickets.forEach(t => {
      const div = document.createElement("div");
      div.className = "ticket";
      div.innerHTML = `
        <b>${t.category} - ${t.name}</b>
        <p>${t.description}</p>
        <p>${t.email}</p>
        <p>Status: ${t.status}</p>
      `;
      ticketsBox.appendChild(div);
    });

    if (!tickets.length) ticketsBox.textContent = "No tickets found.";
  } catch {
    ticketsBox.textContent = "Unable to load tickets.";
  }
}

ticketForm.addEventListener("submit", async e => {
  e.preventDefault();

  const data = Object.fromEntries(new FormData(ticketForm));

  try {
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.error);

    ticketMessage.textContent = "Ticket submitted successfully!";
    ticketForm.reset();
    loadTickets();
  } catch (err) {
    ticketMessage.textContent = err.message;
  }
});

document.getElementById("refresh-tickets")
  .addEventListener("click", loadTickets);

loadTickets();