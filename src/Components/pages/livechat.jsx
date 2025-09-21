import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import "../../ui/LiveChat.css";

const socket = io("http://localhost:3000"); // Backend URL

export default function LiveChat({ currentUser = { id: "me", name: "You", role: "viewer" }, theme = "dark" }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const listRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Socket-dən mesajları dinlə
  useEffect(() => {
    socket.on("chatMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socket.off("chatMessage"); // cleanup
  }, []);

  // Avto-scroll
  useEffect(() => {
    if (!autoScroll) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, autoScroll]);

  const handleSend = () => {
    if (!input.trim()) return;
    const msg = { user: currentUser, text: input, ts: Date.now() };

    // Frontend state-ə əlavə et
    setMessages((prev) => [...prev, msg]);

    // Backend-ə göndər
    socket.emit("chatMessage", msg);

    setInput("");
  };

  const renderBadge = (role) => {
    if (role === "mod") return <span className="badge mod">MOD</span>;
    if (role === "sub") return <span className="badge sub">SUB</span>;
    if (role === "vip") return <span className="badge vip">VIP</span>;
    return null;
  };

  return (
    <div className={`livechat-container ${theme}`}>
      <div className="livechat-header">
        <div className="header-left">
          <div className="avatar">LC</div>
          <div>
            <div className="title">Live Chat</div>
            <div className="sub-title">Streaming • 1.2k viewers</div>
          </div>
          <div className="actions"> <button>Follow</button> 
          <button className="subscribe">Subscribe</button> 
          </div>
        </div>
      </div>

      <div className="livechat-messages" ref={listRef} onScroll={() => setAutoScroll(false)}>
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className={`message-item`}
            >
              <div className="avatar-small">{m.user.name[0]}</div>
              <div className="message-content">
                <div className="message-header">
                  <span className="username">{m.user.name}</span>
                  <span className="timestamp">{new Date(m.ts).toLocaleTimeString()}</span>
                  {renderBadge(m.user.role)}
                </div>
                <div className="text">{m.text}</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="composer">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}
