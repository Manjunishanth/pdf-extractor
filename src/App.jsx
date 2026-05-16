import { useState, useRef, useCallback } from "react";

const ACCENT = "#f97316";
const BG = "#0f0f0f";
const CARD = "#1a1a1a";
const BORDER = "#2a2a2a";

function Spinner() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" style={{ animation: "spin 0.9s linear infinite" }}>
      <circle cx="11" cy="11" r="9" fill="none" stroke="#333" strokeWidth="2.5" />
      <path d="M11 2 a9 9 0 0 1 9 9" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

const PRESETS = [
  { label: "Names & Dates", prompt: "Extract all person names, organization names, and dates mentioned in this document." },
  { label: "Key Points", prompt: "Summarize the key points and main findings from this document as a bullet list." },
  { label: "Tables & Numbers", prompt: "Extract all numerical data, tables, figures, amounts, and statistics from this document." },
  { label: "Contact Info", prompt: "Extract all contact information: names, emails, phone numbers, addresses, and designations." },
  { label: "Signatures & Parties", prompt: "Extract all signing parties, signatories, roles, and any signature-related information." },
];

export default function PDFExtractor() {
  const [file, setFile] = useState(null);
  const [base64, setBase64] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const loadFile = (f) => {
    if (!f || f.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      return;
    }
    setError("");
    setResult("");
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setBase64(e.target.result.split(",")[1]);
    reader.readAsDataURL(f);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    loadFile(f);
  }, []);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const handleExtract = async () => {
    if (!base64) { setError("Please upload a PDF first."); return; }
    if (!prompt.trim()) { setError("Please enter what you want to extract."); return; }
    setError("");
    setResult("");
    setLoading(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              {
                type: "document",
                source: { type: "base64", media_type: "application/pdf", data: base64 }
              },
              {
                type: "text",
                text: prompt.trim() + "\n\nBe thorough, structured, and clear. Format your response using clear sections or bullet points where appropriate."
              }
            ]
          }]
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      const text = data.content?.map(b => b.text || "").join("\n").trim();
      setResult(text || "No content extracted.");
    } catch (err) {
      setError("Extraction failed: " + err.message);
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      minHeight: "100vh", background: BG, color: "#e8e8e8",
      fontFamily: "'DM Mono', 'Courier New', monospace",
      padding: "0", display: "flex", flexDirection: "column", alignItems: "center"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100%{border-color:#f97316;} 50%{border-color:#fb923c;} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        textarea { resize: vertical; }
        textarea:focus, input:focus { outline: none; }
      `}</style>

      {/* Header */}
      <div style={{
        width: "100%", borderBottom: `1px solid ${BORDER}`,
        padding: "20px 40px", display: "flex", alignItems: "center", gap: 14
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 800, letterSpacing: "-0.5px", color: "#fff" }}>
            PDF EXTRACTOR
          </div>
          <div style={{ fontSize: 11, color: "#555", marginTop: 1 }}>AI-powered document intelligence</div>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 820, padding: "36px 24px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Upload Zone */}
        <div>
          <label style={{ fontSize: 11, fontWeight: 500, color: "#666", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            01 — Upload PDF
          </label>
          <div
            onClick={() => fileRef.current.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            style={{
              marginTop: 10, border: `2px dashed ${dragging ? ACCENT : file ? "#3a3a3a" : BORDER}`,
              borderRadius: 12, padding: "28px 20px", textAlign: "center", cursor: "pointer",
              background: dragging ? "rgba(249,115,22,0.04)" : file ? "#161616" : "transparent",
              transition: "all 0.2s", animation: dragging ? "pulse 1s infinite" : "none"
            }}
          >
            <input ref={fileRef} type="file" accept="application/pdf" style={{ display: "none" }}
              onChange={e => loadFile(e.target.files[0])} />
            {file ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                <FileIcon />
                <div style={{ textAlign: "left" }}>
                  <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{file.name}</div>
                  <div style={{ color: "#555", fontSize: 12, marginTop: 3 }}>
                    {(file.size / 1024).toFixed(1)} KB · Click to replace
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 13, color: "#555" }}>
                  Drop a PDF here or <span style={{ color: ACCENT }}>click to browse</span>
                </div>
                <div style={{ fontSize: 11, color: "#3a3a3a", marginTop: 6 }}>PDF files only</div>
              </div>
            )}
          </div>
        </div>

        {/* Prompt */}
        <div>
          <label style={{ fontSize: 11, fontWeight: 500, color: "#666", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            02 — What to Extract
          </label>

          {/* Presets */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10, marginBottom: 10 }}>
            {PRESETS.map(p => (
              <button key={p.label} onClick={() => setPrompt(p.prompt)}
                style={{
                  padding: "6px 13px", borderRadius: 20, fontSize: 11, cursor: "pointer", fontFamily: "inherit",
                  border: `1px solid ${prompt === p.prompt ? ACCENT : BORDER}`,
                  background: prompt === p.prompt ? "rgba(249,115,22,0.12)" : "transparent",
                  color: prompt === p.prompt ? ACCENT : "#666",
                  transition: "all 0.15s"
                }}>
                {p.label}
              </button>
            ))}
          </div>

          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="e.g. Extract all invoice numbers, vendor names, and total amounts..."
            rows={3}
            style={{
              width: "100%", padding: "14px 16px",
              background: CARD, border: `1px solid ${BORDER}`,
              borderRadius: 10, color: "#e8e8e8", fontSize: 13,
              fontFamily: "inherit", lineHeight: 1.6,
              transition: "border-color 0.15s"
            }}
            onFocus={e => e.target.style.borderColor = ACCENT}
            onBlur={e => e.target.style.borderColor = BORDER}
          />
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13
          }}>{error}</div>
        )}

        {/* Extract Button */}
        <button
          onClick={handleExtract}
          disabled={loading || !file}
          style={{
            padding: "14px 28px", background: loading || !file ? "#222" : ACCENT,
            border: "none", borderRadius: 10, color: loading || !file ? "#444" : "#fff",
            fontSize: 13, fontWeight: 500, cursor: loading || !file ? "not-allowed" : "pointer",
            fontFamily: "inherit", letterSpacing: "0.03em",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            transition: "all 0.2s", alignSelf: "flex-start"
          }}>
          {loading ? <><Spinner /> Extracting…</> : "→ Extract Details"}
        </button>

        {/* Result */}
        {result && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <label style={{ fontSize: 11, fontWeight: 500, color: "#666", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                03 — Extracted Details
              </label>
              <button
                onClick={handleCopy}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "6px 12px", background: "transparent",
                  border: `1px solid ${BORDER}`, borderRadius: 6,
                  color: copied ? "#4ade80" : "#666", fontSize: 11,
                  cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s"
                }}>
                <CopyIcon /> {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div style={{
              background: CARD, border: `1px solid ${BORDER}`,
              borderRadius: 12, padding: "20px 22px",
              fontSize: 13, lineHeight: 1.8, color: "#d4d4d4",
              whiteSpace: "pre-wrap", wordBreak: "break-word",
              maxHeight: 480, overflowY: "auto"
            }}>
              {result}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
