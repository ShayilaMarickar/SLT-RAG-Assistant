import { useState } from "react"
import axios from "axios"

export default function App() {
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  const ask = async () => {
    if (!question.trim()) return
    const userMsg = { role: "user", text: question }
    setMessages(prev => [...prev, userMsg])
    setQuestion("")
    setLoading(true)
    try {
      const res = await axios.post("http://127.0.0.1:8000/ask", { question })
      setMessages(prev => [...prev, { role: "bot", text: res.data.answer, sources: res.data.sources }])
    } catch {
      setMessages(prev => [...prev, { role: "bot", text: "Error connecting to server." }])
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif", padding: "0 20px" }}>
      <h1 style={{ color: "#003087" }}>SLT Assistant</h1>
      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, minHeight: 300, marginBottom: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 12, textAlign: m.role === "user" ? "right" : "left" }}>
            <span style={{
              background: m.role === "user" ? "#003087" : "#f0f0f0",
              color: m.role === "user" ? "white" : "black",
              padding: "8px 14px", borderRadius: 16, display: "inline-block", maxWidth: "80%"
            }}>{m.text}</span>
            {m.sources && <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
              Sources: {[...new Set(m.sources)].join(", ")}
            </div>}
          </div>
        ))}
        {loading && <p style={{ color: "#888" }}>Thinking...</p>}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => e.key === "Enter" && ask()}
          placeholder="Ask about SLT services..."
          style={{ flex: 1, padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15 }}
        />
        <button onClick={ask} style={{
          padding: "10px 20px", background: "#003087", color: "white",
          border: "none", borderRadius: 8, cursor: "pointer", fontSize: 15
        }}>Send</button>
      </div>
    </div>
  )
}