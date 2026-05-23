import { useState } from "react";
import { useEffect } from "react";
import { io } from "socket.io-client";
import "../App.css";
const socket = io("http://localhost:5000");

function Chat() {
  const channels = ["general", "study", "tech", "random","gaming"];

  const [selectedChannel, setSelectedChannel] = useState("general");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  useEffect(() => {
  socket.on("receive_message", (data) => {
    setMessages((prev) => [...prev, data]);
  });

  return () => {
    socket.off("receive_message");
  };
}, []);

  const user = JSON.parse(localStorage.getItem("user"));
const sendMessage = (e) => {
  e.preventDefault();

  if (!message.trim()) return;

  const newMessage = {
    user: user?.username || "Unknown",
    text: message,
    channel: selectedChannel,
  };

  socket.emit("send_message", newMessage);

  setMessage("");
};

 return (
  <div className="app">
    <div className="sidebar">
      <h2>Discord Clone</h2>

      {channels.map((channel) => (
        <button
          key={channel}
          onClick={() => setSelectedChannel(channel)}
          className={`channel-btn ${
            selectedChannel === channel ? "active" : ""
          }`}
        >
          # {channel}
        </button>
      ))}
    </div>

    <div className="chat">
      <div className="chat-header">#{selectedChannel}</div>

      <div className="messages">
        {messages .filter((msg) => msg.channel === selectedChannel).map((msg, index) => (
            <div className="message" key={index}>
              <strong>{msg.user}: </strong>
              <span>{msg.text}</span>
            </div>
          ))}
      </div>

      <form className="message-form" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder={`Message #${selectedChannel}`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button type="submit">Send</button>
      </form>
    </div>
  </div>
);
}
export default Chat;