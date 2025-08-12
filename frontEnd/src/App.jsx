import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";

const getCurrentTime = () => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const App = () => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello How can I help you",
      timeStamp: new Date().toLocaleTimeString(),
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message to UI
    setMessages((prevMessages) => [
      ...prevMessages,
      { id: Date.now(), text: input, sender: "user", time: getCurrentTime() },
    ]);

    // Send to server
    if (socket) {
      socket.emit("ai-message", input);
    }

    setInput("");
  };

  useEffect(() => {
    const socketInstance = io("http://localhost:3000");
    setSocket(socketInstance);

    socketInstance.on("ai-message-response", (response) => {
      const botMessage = {
        id: Date.now() + 1,
        text: response,
        time: getCurrentTime(),
        sender: "bot",
      };
      setMessages((prevMessages) => [...prevMessages, botMessage]);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message ${msg.sender === "user" ? "user" : "bot"}`}
          >
            <div>{msg.text}</div>
            <div className="chat-time">{msg.time || msg.timeStamp}</div>
          </div>
        ))}
      </div>

      <form className="chat-input-area" onSubmit={handleSend}>
        <input
          type="text"
          className="chat-input"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="chat-send-btn">
          Send
        </button>
      </form>
    </div>
  );
};

export default App;
