const chat = document.getElementById("chat");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const geoBtn = document.getElementById("geoBtn");

let ws;

function connect() {
  ws = new WebSocket("wss://echo.websocket.org/");

  ws.onopen = () => {
    addMessage("Сообщение от сервера", "Соединение установлено", "server");
  };

  ws.onmessage = (event) => {
    if (event.data.startsWith("https://www.openstreetmap.org/")) {
      addMessage("Гео-локация", event.data);
    } else {
      addMessage("Сообщение от сервера", event.data, "server");
    }
  };

  ws.onerror = () => {
    addMessage("Сообщение от сервера", "Ошибка соединения", "server");
  };

  ws.onclose = () => {
    addMessage(
      "Сообщение от сервера",
      "Соединение закрыто. Повторное подключение...",
      "server"
    );
    setTimeout(connect, 3000);
  };
}

function addMessage(sender, message, type) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message");

  if (type === "user") {
    msgDiv.className = "message user";
    msgDiv.innerHTML = `<strong>${sender}:</strong> ${message}`;

  } else 
    if (type === "server") {
    msgDiv.className = "message server";
    msgDiv.innerHTML = `<strong>${sender}:</strong> ${message}`;
  } 

  if (sender === "Гео-локация") {
    msgDiv.classList.remove("message");
  } else {
    msgDiv.innerHTML = `<strong>${sender}:</strong> ${message}`;
  }

  chat.appendChild(msgDiv);
  chat.scrollTop = chat.scrollHeight;
}

sendBtn.onclick = () => {
  const message = messageInput.value.trim();
  if (message && ws.readyState === WebSocket.OPEN) {
    ws.send(message);
    addMessage("Сообщение отправителя", message, "user");
    messageInput.value = "";
  }
};

geoBtn.onclick = () => {
  if (!navigator.geolocation) {
    alert("Геолокация не поддерживается вашим браузером.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      const mapLink = `https://www.openstreetmap.org/#map=18/${latitude}/${longitude}`;

      if (ws.readyState === WebSocket.OPEN) {
        ws.send(`${mapLink}`);
      }
      const msgDiv = document.createElement("div");
      msgDiv.innerHTML = `<a href="${mapLink}" target="_blank">Гео-локация</a>`;
      chat.appendChild(msgDiv);
      chat.scrollTop = chat.scrollHeight;
    },
    () => alert("Не удалось получить геолокацию")
  );
};

connect();
