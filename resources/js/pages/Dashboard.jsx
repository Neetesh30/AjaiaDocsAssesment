import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shareEmail, setShareEmail] = useState("");
  const [shareTarget, setShareTarget] = useState(null);

  const loadDocuments = async () => {
    try {
      const { data } = await api.get("/documents");
      setDocuments(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("ajaia_token");
    if (!token) {
      navigate("/");
      return;
    }

    loadDocuments();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("ajaia_token");
    localStorage.removeItem("ajaia_user");
    navigate("/");
  };

  const createDocument = async () => {
    const { data } = await api.post("/documents", { title: "Untitled Document" });
    navigate(`/editor/${data.id}`);
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const content = await file.text();
    const { data } = await api.post("/documents", {
      title: file.name.replace(/\.[^.]+$/, "") || file.name,
      content,
    });

    navigate(`/editor/${data.id}`);
  };

  const shareDocument = async (documentId) => {
    try {
      await api.post(`/documents/${documentId}/share`, { email: shareEmail });
      setShareEmail("");
      setShareTarget(null);
      await loadDocuments();
      alert("Document shared successfully.");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to share document.");
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: 24, fontFamily: "Arial, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <div>
          <p style={{ textTransform: "uppercase", letterSpacing: 3, color: "#2563eb", fontSize: 12, marginBottom: 4 }}>Workspace</p>
          <h2 style={{ margin: 0, fontSize: 28 }}>My Documents</h2>
          <p style={{ color: "#4b5563", marginTop: 6 }}>Create, upload, and share lightweight documents from one place.</p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <label style={uploadButton}>
            Upload .txt/.md
            <input type="file" accept=".txt,.md" onChange={handleUpload} style={{ display: "none" }} />
          </label>
          <button onClick={createDocument} style={primaryButton}>+ New Document</button>
          <button onClick={logout} style={logoutButton}>Logout</button>
        </div>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        {loading ? <p>Loading documents...</p> : documents.length === 0 ? <p>No documents yet. Start by creating or uploading one.</p> : documents.map((doc) => (
          <article key={doc.id} style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
              <div>
                <p style={badgeStyle}>{doc.owner_id === Number(JSON.parse(localStorage.getItem("ajaia_user") || "{}")?.id) ? "Owned" : "Shared"}</p>
                <h3 style={{ margin: "6px 0", fontSize: 20 }}>{doc.title}</h3>
                <p style={{ color: "#4b5563", fontSize: 13, margin: 0 }}>
                  Last updated {new Date(doc.updated_at).toLocaleString()}
                </p>
              </div>
              <button onClick={() => navigate(`/editor/${doc.id}`)} style={secondaryButton}>Open</button>
            </div>

            <p style={{ color: "#374151", marginTop: 12, fontSize: 14, minHeight: 44 }}>
              {doc.content ? "Rich text content is available in the editor." : "Start writing and save your changes here."}
            </p>

            <div style={{ marginTop: 12 }}>
              <input
                value={shareTarget === doc.id ? shareEmail : ""}
                onChange={(event) => { setShareTarget(doc.id); setShareEmail(event.target.value); }}
                placeholder="Share with another user"
                style={inputStyle}
              />
              <button onClick={() => shareDocument(doc.id)} style={shareButton}>Share</button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

const cardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: 18,
  padding: 16,
  background: "#fff",
  boxShadow: "0 10px 24px rgba(15,23,42,0.06)",
};

const badgeStyle = {
  display: "inline-block",
  background: "#eff6ff",
  color: "#1d4ed8",
  borderRadius: 999,
  padding: "4px 8px",
  fontSize: 12,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: 1,
};

const primaryButton = {
  border: "none",
  borderRadius: 10,
  background: "linear-gradient(135deg, #0f766e, #2563eb)",
  color: "white",
  padding: "10px 14px",
  cursor: "pointer",
  fontWeight: 700,
};

const secondaryButton = {
  border: "1px solid #cbd5e1",
  borderRadius: 10,
  background: "#f8fafc",
  padding: "8px 10px",
  cursor: "pointer",
};

const shareButton = {
  marginTop: 8,
  width: "100%",
  border: "none",
  borderRadius: 10,
  background: "#111827",
  color: "white",
  padding: "8px 10px",
  cursor: "pointer",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #d1d5db",
  borderRadius: 10,
  padding: "8px 10px",
};

const uploadButton = {
  border: "1px solid #cbd5e1",
  borderRadius: 10,
  background: "#f8fafc",
  color: "#111827",
  padding: "10px 14px",
  cursor: "pointer",
  fontWeight: 700,
};

const logoutButton = {
  border: "1px solid #fecaca",
  borderRadius: 10,
  background: "#fff1f2",
  color: "#b91c1c",
  padding: "10px 14px",
  cursor: "pointer",
  fontWeight: 700,
};