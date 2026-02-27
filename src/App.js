import React, { useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function App() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [config, setConfig] = useState({
    publicAccess: true,
    encryption: false,
    mfa: false
  });

  const handleScan = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/scan",
        config
      );
      setData(response.data);
      setHistory(prev => [...prev, response.data.score]);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const downloadPDF = () => {
    const input = document.getElementById("dashboard-section");

    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.setFontSize(18);
      pdf.text("SecureNova Security Report", 14, 15);

      pdf.setFontSize(10);
      pdf.text(
        `Generated on: ${new Date().toLocaleString()}`,
        14,
        22
      );

      pdf.addImage(imgData, "PNG", 0, 30, imgWidth, imgHeight);
      pdf.save("SecureNova_Report.pdf");
    });
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#22c55e";
    if (score >= 50) return "#facc15";
    return "#ef4444";
  };

  const chartData = history.map((score, index) => ({
    name: `Scan ${index + 1}`,
    score
  }));

  return (
    <div
      style={{
        display: "flex",
        background: "#0f172a",
        minHeight: "100vh",
        color: "white",
        fontFamily: "Inter, Arial"
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: sidebarOpen ? "220px" : "70px",
          background: "#1e293b",
          padding: "20px",
          transition: "0.3s"
        }}
      >
        <button onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
        {sidebarOpen && (
          <>
            <h2>SecureNova</h2>
            <p>Dashboard</p>
            <p>Reports</p>
            <p>Settings</p>
          </>
        )}
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: "40px" }}>
        <h1 style={{ color: "#22d3ee" }}>SecureNova</h1>
        <p style={{ color: "#94a3b8" }}>
          Multi-Cloud Security Intelligence Platform
        </p>

        {/* Config Section */}
        <div
          style={{
            background: "#1e293b",
            padding: "20px",
            borderRadius: "12px",
            marginTop: "20px"
          }}
        >
          <h3>Simulate Cloud Configuration</h3>

          {["publicAccess", "encryption", "mfa"].map((key) => (
            <div key={key}>
              <input
                type="checkbox"
                checked={config[key]}
                onChange={(e) =>
                  setConfig({ ...config, [key]: e.target.checked })
                }
              />{" "}
              {key}
            </div>
          ))}

          <button
            onClick={handleScan}
            style={{
              marginTop: "15px",
              padding: "10px 20px",
              borderRadius: "8px",
              border: "none",
              background: "#22d3ee",
              color: "#0f172a",
              fontWeight: "bold"
            }}
          >
            {loading ? "Scanning..." : "Run Scan"}
          </button>
        </div>

        {/* DASHBOARD SECTION FOR PDF */}
        {data && (
          <div id="dashboard-section">
            {/* Summary Cards */}
            <div
              style={{
                display: "flex",
                gap: "20px",
                marginTop: "30px"
              }}
            >
              <div
                style={{
                  flex: 1,
                  background: "#1e293b",
                  padding: "20px",
                  borderRadius: "12px"
                }}
              >
                <h3>Security Score</h3>
                <h1 style={{ color: getScoreColor(data.score) }}>
                  {data.score}
                </h1>
                <span
                  style={{
                    background:
                      data.complianceStatus === "Compliant"
                        ? "#22c55e"
                        : "#ef4444",
                    padding: "6px 12px",
                    borderRadius: "6px"
                  }}
                >
                  {data.complianceStatus}
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  background: "#1e293b",
                  padding: "20px",
                  borderRadius: "12px"
                }}
              >
                <h3>Risk Distribution</h3>
                <p style={{ color: "#ef4444" }}>
                  High:{" "}
                  {data.issues.filter((i) => i.level === "High").length}
                </p>
                <p style={{ color: "#facc15" }}>
                  Medium:{" "}
                  {data.issues.filter((i) => i.level === "Medium").length}
                </p>
              </div>

              <div
                style={{
                  flex: 1,
                  background: "#1e293b",
                  padding: "20px",
                  borderRadius: "12px"
                }}
              >
                <h3>Business Impact</h3>
                <p style={{ color: "#f87171" }}>
                  {data.estimatedLoss}
                </p>
              </div>
            </div>

            {/* Trend Graph */}
            <div
              style={{
                background: "#1e293b",
                padding: "30px",
                borderRadius: "12px",
                marginTop: "30px"
              }}
            >
              <h2>Security Trend Analysis</h2>
              <LineChart width={900} height={300} data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#22d3ee"
                  strokeWidth={3}
                />
              </LineChart>
            </div>
          </div>
        )}

        {/* Download Button */}
        {data && (
          <button
            onClick={downloadPDF}
            style={{
              marginTop: "30px",
              padding: "10px 20px",
              borderRadius: "8px",
              border: "none",
              background: "#9333ea",
              color: "white",
              fontWeight: "bold"
            }}
          >
            Download Security Report (PDF)
          </button>
        )}
      </div>
    </div>
  );
}

export default App;