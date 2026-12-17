const config = window.UNION_CONFIG;

document.getElementById("join").onclick = async () => {
  try {
    await navigator.clipboard.writeText(config.serverAddress);
    alert("Server address copied!");
  } catch {
    alert("Server address: " + config.serverAddress);
  }
};

document.getElementById("discord").href =
  config.discordInvite || "#";

async function refreshStatus() {
  if (!config.statusApi) return;

  try {
    const response = await fetch(config.statusApi);
    const data = await response.json();

    document.getElementById("network").textContent =
      data.online ? "ONLINE" : "OFFLINE";

    document.getElementById("players").textContent =
      `${data.playersOnline} / ${data.playersMax}`;

    document.getElementById("version").textContent =
      data.version || "--";

    document.getElementById("statusText").textContent =
      data.online ? "SERVER ONLINE" : "SERVER OFFLINE";

    document.getElementById("statusDetail").textContent =
      data.motd || "Status received";

    document.getElementById("statusPlayers").textContent =
      `${data.playersOnline} / ${data.playersMax}`;

    document.getElementById("statusVersion").textContent =
      data.version || "--";
  } catch {
    document.getElementById("statusText").textContent =
      "STATUS UNAVAILABLE";
  }
}

document.getElementById("refresh").onclick = refreshStatus;
refreshStatus();
setInterval(refreshStatus, 60000);

document.getElementById("chatForm").onsubmit = async event => {
  event.preventDefault();

  const input = document.getElementById("question");
  const messages = document.getElementById("messages");
  const question = input.value.trim();

  if (!question) return;

  messages.innerHTML += `<p><strong>You:</strong> ${escapeHTML(question)}</p>`;
  input.value = "";

  if (!config.assistantApi) {
    messages.innerHTML +=
      "<p><strong>Union:</strong> Assistant backend is not connected yet.</p>";
    return;
  }

  try {
    const response = await fetch(config.assistantApi, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question })
    });

    const data = await response.json();

    const reply = document.createElement("p");
    reply.textContent = "Union: " + (data.reply || "No answer available.");
    messages.appendChild(reply);
  } catch {
    messages.innerHTML +=
      "<p><strong>Union:</strong> I'm temporarily unavailable.</p>";
  }
};

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
    }
