import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import api from "../services/api";

const normalizeEditorHtml = (value) =>
  String(value || "")
    .replace(/dir=['"]rtl['"]/gi, 'dir="ltr"')
    .replace(/direction:\s*rtl/gi, "direction: ltr")
    .replace(/text-align:\s*right/gi, "text-align: left");

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const [title, setTitle] = useState("Untitled Document");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("ajaia_token");
    if (!token) {
      navigate("/");
      return;
    }

    const loadDocument = async () => {
      const { data } = await api.get(`/documents/${id}`);
      setTitle(data.title || "Untitled Document");
      setContent(normalizeEditorHtml(data.content || "<p>Start writing...</p>"));
    };

    loadDocument();
  }, [id, navigate]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = normalizeEditorHtml(content);
      editorRef.current.setAttribute("dir", "ltr");
      editorRef.current.style.direction = "ltr";
      editorRef.current.style.textAlign = "left";
    }
  }, [content]);

  const saveDocument = async () => {
    const safeContent = normalizeEditorHtml(content);
    setContent(safeContent);
    setSaving(true);
    try {
      await api.put(`/documents/${id}`, { title, content: safeContent });
    } finally {
      setSaving(false);
    }
  };

  const applyFormat = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    const nextHtml = normalizeEditorHtml(editorRef.current?.innerHTML || "");
    editorRef.current.style.direction = "ltr";
    editorRef.current.style.textAlign = "left";
    editorRef.current.setAttribute("dir", "ltr");
    setContent(nextHtml);
  };

  const downloadPdf = async () => {
    if (!editorRef.current) return;

    setDownloadingPdf(true);

    try {
      const exportElement = editorRef.current;
      const originalDirection = exportElement.style.direction;
      const originalTextAlign = exportElement.style.textAlign;
      const originalDir = exportElement.getAttribute("dir");

      exportElement.style.direction = "ltr";
      exportElement.style.textAlign = "left";
      exportElement.setAttribute("dir", "ltr");

      const canvas = await html2canvas(exportElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imageData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const imageWidth = pageWidth - margin * 2;
      const imageHeight = (canvas.height * imageWidth) / canvas.width;

      let heightLeft = imageHeight;
      let position = margin;

      pdf.addImage(imageData, "PNG", margin, position, imageWidth, imageHeight);
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        position = margin - heightLeft + imageHeight;
        pdf.addPage();
        pdf.addImage(imageData, "PNG", margin, position, imageWidth, imageHeight);
        heightLeft -= pageHeight - margin * 2;
      }

      const fileName = `${(title || "document").trim().replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "document"}.pdf`;
      pdf.save(fileName);

      exportElement.style.direction = originalDirection;
      exportElement.style.textAlign = originalTextAlign;
      exportElement.setAttribute("dir", originalDir || "ltr");
    } catch (error) {
      console.error("PDF export failed", error);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: 24, fontFamily: "Arial, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div>
          <p style={{ textTransform: "uppercase", letterSpacing: 3, color: "#2563eb", fontSize: 12, marginBottom: 4 }}>Editor</p>
          <h2 style={{ margin: 0, fontSize: 28 }}>Document Editor</h2>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={() => navigate("/dashboard")} style={secondaryButton}>Back to Dashboard</button>
          <button onClick={saveDocument} style={primaryButton}>{saving ? "Saving..." : "Save"}</button>
          <button onClick={downloadPdf} style={secondaryButton}>{downloadingPdf ? "Preparing PDF..." : "Download PDF"}</button>
          <button onClick={() => { localStorage.removeItem("ajaia_token"); localStorage.removeItem("ajaia_user"); navigate("/"); }} style={logoutButton}>Logout</button>
        </div>
      </header>

      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={saveDocument}
        style={titleInput}
      />

      <div style={toolbarStyle}>
        <button onClick={() => applyFormat("bold")} style={toolButton}>Bold</button>
        <button onClick={() => applyFormat("italic")} style={toolButton}>Italic</button>
        <button onClick={() => applyFormat("underline")} style={toolButton}>Underline</button>
        <button onClick={() => applyFormat("formatBlock", "h2")} style={toolButton}>Heading</button>
        <button onClick={() => applyFormat("insertUnorderedList")} style={toolButton}>Bullet List</button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(event) => {
          event.currentTarget.style.direction = "ltr";
          event.currentTarget.style.textAlign = "left";
          event.currentTarget.setAttribute("dir", "ltr");
          setContent(normalizeEditorHtml(event.currentTarget.innerHTML));
        }}
        style={editorStyle}
        dir="ltr"
      />
    </div>
  );
}

const titleInput = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 14px",
  fontSize: 24,
  border: "1px solid #d1d5db",
  borderRadius: 14,
  marginBottom: 12,
};

const toolbarStyle = {
  display: "flex",
  gap: 8,
  flexWrap: "wrap",
  marginBottom: 12,
};

const toolButton = {
  border: "1px solid #cbd5e1",
  borderRadius: 10,
  background: "#fff",
  padding: "8px 10px",
  cursor: "pointer",
};

const editorStyle = {
  minHeight: "420px",
  border: "1px solid #d1d5db",
  borderRadius: 18,
  padding: 16,
  background: "#fff",
  boxShadow: "0 10px 24px rgba(15,23,42,0.06)",
  lineHeight: 1.6,
  textAlign: "left",
  direction: "ltr",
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
  padding: "10px 14px",
  cursor: "pointer",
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