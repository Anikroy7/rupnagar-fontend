import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, Paperclip, Mic, Video, ChevronLeft, CreditCard } from "lucide-react";
import Layout from "@/components/Layout";
import { artists, chatMessages } from "@/data/mockData";

const Chat = () => {
  const { id } = useParams();
  const artist = artists.find((a) => a.id === Number(id)) || artists[0];
  const [messages, setMessages] = useState(chatMessages);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: messages.length + 1, sender: "customer", text: input, time: "Now" }]);
    setInput("");
  };

  return (
    <Layout>
      <section className="h-[calc(100vh-4rem)] flex flex-col">
        {/* Header */}
        <div className="glass-card border-b border-border/50 px-4 py-3 flex items-center gap-3">
          <Link to={`/artist/${artist.id}`} className="p-1 hover:bg-muted rounded-lg">
            <ChevronLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
          <img src={artist.image} alt={artist.name} className="w-10 h-10 rounded-full object-cover" />
          <div className="flex-1">
            <h3 className="font-semibold text-foreground text-sm">{artist.name}</h3>
            <span className="text-xs text-primary flex items-center gap-1">● Online</span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Mic className="h-4 w-4 text-muted-foreground" /></button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Video className="h-4 w-4 text-muted-foreground" /></button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors gold-gradient-btn !p-2 rounded-lg"><CreditCard className="h-4 w-4" /></button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.sender === "customer" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                msg.sender === "customer"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "glass-card rounded-bl-md"
              }`}>
                <p>{msg.text}</p>
                <p className={`text-xs mt-1 ${msg.sender === "customer" ? "text-primary-foreground/60" : "text-muted-foreground"}`}>{msg.time}</p>
              </div>
            </motion.div>
          ))}
          <div className="flex justify-start">
            <div className="glass-card px-4 py-2 rounded-2xl">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="glass-card border-t border-border/50 px-4 py-3">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Paperclip className="h-5 w-5 text-muted-foreground" />
            </button>
            <input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Mic className="h-5 w-5 text-muted-foreground" />
            </button>
            <button onClick={sendMessage} className="gold-gradient-btn p-2.5 rounded-xl">
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Chat;
