import React from "react";
import { useSelector } from "react-redux";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const DEFAULT_COLORS = [
  "rgba(255, 99, 132, 0.6)",
  "rgba(54, 162, 235, 0.6)",
  "rgba(255, 206, 86, 0.6)",
  "rgba(75, 192, 192, 0.6)",
  "rgba(153, 102, 255, 0.6)",
  "rgba(255, 159, 64, 0.6)",
  "rgba(199, 199, 199, 0.6)",
  "rgba(83, 102, 255, 0.6)",
  "rgba(255, 102, 178, 0.6)",
  "rgba(60, 179, 113, 0.6)",
];

function colorFor(index) {
  return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

const capitalize = (s) =>
  String(s)
    .toLowerCase()
    .split(" ")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");

const GenrePieChart = ({ booksProp } = {}) => {
  const booksFromStore = useSelector((state) => state.libros?.listaLibros ?? []);
  const books = booksProp ?? booksFromStore;

  if (!books || books.length === 0) {
    return (
      <div className="chart-container">
        <div className="empty-state" role="status" aria-live="polite">
          <strong>Libros por género</strong>
          <div style={{ height: 6 }} />
          <p style={{ margin: 0 }}>No hay libros para mostrar la gráfica.</p>
        </div>
      </div>
    );
  }

  const counts = {};
  books.forEach((b) => {
    const raw = b.genero ?? b.genre ?? "Sin género";
    const key = String(raw).trim() || "Sin género";
    counts[key] = (counts[key] || 0) + 1;
  });

  const labels = Object.keys(counts).map(capitalize);
  const dataValues = Object.keys(counts).map((k) => counts[k]);
  // No usamos la leyenda: mantenemos labels simples (la información se ve en el tooltip)

  const backgroundColor = labels.map((_, i) => colorFor(i));
  const borderColor = backgroundColor.map((c) => c.replace(/0\.6\)/, "1)"));

  const data = {
    labels,
    datasets: [
      {
        data: dataValues,
        backgroundColor,
        borderColor,
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "right",
        labels: { color: "#fff" },
      },
      tooltip: {
        mode: "index",
        callbacks: {
          // Mostrar tooltip con la etiqueta original y el conteo
          label: function (context) {
            const idx = context.dataIndex;
            const label = labels[idx] ?? context.label;
            const value = dataValues[idx] ?? context.raw;
            return `${label}: ${value}`;
          },
        },
      },
    },
  };

  return (
    <div className="chart-container" style={{ height: 320 }}>
      <h3 style={{ marginTop: 0 }}>Libros por género</h3>
      <div style={{ height: 260 }}>
        <Pie data={data} options={options} />
      </div>
    </div>
  );
};

export default GenrePieChart;
