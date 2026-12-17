const config = window.UNION_CONFIG;

const $ = id => document.getElementById(id);

$("join").onclick = async () => {
  try {
    await navigator.clipboard.writeText(config.serverAddress);
    alert("Server address copied!");
  } catch {
    alert("Server address: " + config.serverAddress);
  }
};

$("discord").href = config.discordInvite || "#";

async function refreshStatus() {
  if (!config.statusApi) return;

  $("statusText").textContent = "CHECKING...";
  $("network").textContent = "CHECKING";

  try {
    const response = await fetch(config.statusApi);

    if (!response.ok) {
      throw new Error("API returned " + response.status);
    }

    const data = await response.json();

    const online = data.online === true;
    const current = data.players?.online ?? 0;
    const maximum = data.players?.max ?? 0;

    const version = data.version || "--";

    const motd = Array.isArray(data.motd?.clean)
      ? data.motd.clean.join(" ")
      : data.motd?.clean || "No server description available";

    $("network").textContent = online ? "ONLINE" : "OFFLINE";
    $("players").textContent = `${current} / ${maximum}`;
    $("version").textContent = version;

    $("statusText").textContent =
      online ? "SERVER ONLINE" : "SERVER OFFLINE";

    $("statusDetail").textContent = motd;
    $("statusPlayers").textContent = `${current} / ${maximum}`;
    $("statusVersion").textContent = version;

  } catch (error) {
    console.error("UnionMC status error:", error);

    $("network").textContent = "UNKNOWN";
    $("players").textContent = "-- / --";
    $("version").textContent = "--";

    $("statusText").textContent = "STATUS UNAVAILABLE";
    $("statusDetail").textContent = "Could not reach the status API.";
    $("statusPlayers").textContent = "-- / --";
    $("statusVersion").textContent = "--";
  }
}

$("refresh").onclick = refreshStatus;

refreshStatus();
setInterval(refreshStatus, 60000);

$("chatForm").onsubmit = async event => {
  event.preventDefault();

  const input = $("question");
  const messages = $("messages");
  const question = input.value.trim();

  if (!question) return;

  messages.innerHTML +=
    `<p><strong>You:</strong> ${escapeHTML(question)}</p>`;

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

    if (!response.ok) throw new Error("Assistant API error");

    const data = await response.json();

    const reply = document.createElement("p");
    reply.textContent =
      "Union: " + (data.reply || "No answer available.");

    messages.appendChild(reply);

  } catch {
    const reply = document.createElement("p");
    reply.textContent = "Union: I'm temporarily unavailable.";
    messages.appendChild(reply);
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
