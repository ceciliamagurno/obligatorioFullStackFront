import React from "react";
import { useSelector } from "react-redux";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const DEFAULT_COLORS = [
  "rgba(255, 99, 132, 0.7)",
  "rgba(54, 162, 235, 0.7)",
  "rgba(255, 206, 86, 0.7)",
  "rgba(75, 192, 192, 0.7)",
  "rgba(153, 102, 255, 0.7)",
  "rgba(255, 159, 64, 0.7)",
  "rgba(199, 199, 199, 0.7)",
  "rgba(83, 102, 255, 0.7)",
  "rgba(255, 102, 178, 0.7)",
  "rgba(60, 179, 113, 0.7)",
];

const colorFor = (i) => DEFAULT_COLORS[i % DEFAULT_COLORS.length];

const capitalize = (s) =>
  String(s)
    .toLowerCase()
    .split(" ")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");

const CountryBarChart = ({ booksProp } = {}) => {
  const booksFromStore = useSelector((state) => state.libros?.listaLibros ?? []);
  const books = booksProp ?? booksFromStore;

  if (!books || books.length === 0) {
    return (
      <div className="chart-container">
        <div className="empty-state" role="status" aria-live="polite">
          <strong>Libros por país</strong>
          <div style={{ height: 6 }} />
          <p style={{ margin: 0 }}>No hay datos de país para mostrar.</p>
        </div>
      </div>
    );
  }

  const counts = {};
  books.forEach((b) => {
    const raw = b.pais ?? b.country ?? b.origen ?? "Sin país";
    const key = String(raw).trim() || "Sin país";
    counts[key] = (counts[key] || 0) + 1;
  });

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = entries.slice(0, 12);

  const labels = top.map((e) => capitalize(e[0]));
  const dataValues = top.map((e) => e[1]);

  const backgroundColor = labels.map((_, i) => colorFor(i));
  const borderColor = backgroundColor.map((c) => c.replace(/0\.7\)/, "1)"));

  const data = {
    labels,
    datasets: [
      {
        label: "Cantidad de libros",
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
      legend: { position: "top", labels: { color: "#fff" } },
      title: { display: true, text: "", color: "#fff" },
    },
    scales: {
      x: { ticks: { color: "#fff" } },
      y: {
        ticks: {
          color: "#fff",
          stepSize: 1,
          precision: 0,
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="chart-container" style={{ height: 360 }}>
      <h3 style={{ marginTop: 0 }}>Libros por país</h3>
      <div style={{ height: 300 }}>
        <Bar options={options} data={data} />
      </div>
    </div>
  );
};

export default CountryBarChart;
