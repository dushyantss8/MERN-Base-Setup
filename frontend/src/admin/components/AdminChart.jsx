import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const palette = ['#2563eb', '#0f766e', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

const AdminChart = ({ type = 'line', labels = [], values = [], datasets, title }) => {
  let data;

  if (datasets) {
    data = {
      labels,
      datasets: datasets.map((set, index) => ({
        label: set.label,
        data: set.values,
        backgroundColor: type === 'line' ? 'transparent' : palette[index % palette.length],
        borderColor: palette[index % palette.length],
        borderWidth: 2,
        borderRadius: 4,
        tension: 0.35,
      })),
    };
  } else if (type === 'line') {
    data = {
      labels,
      datasets: [
        {
          label: title || 'Series',
          data: values,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.12)',
          fill: true,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    };
  } else if (type === 'bar') {
    data = {
      labels,
      datasets: [
        {
          label: title || 'Series',
          data: values,
          backgroundColor: 'rgba(37, 99, 235, 0.8)',
          borderRadius: 4,
        },
      ],
    };
  } else {
    data = {
      labels,
      datasets: [
        {
          label: title || 'Series',
          data: values,
          backgroundColor: labels.map((_, i) => palette[i % palette.length]),
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 12, usePointStyle: true },
      },
    },
    scales:
      type === 'doughnut' || type === 'pie'
        ? undefined
        : {
            x: { grid: { display: false } },
            y: { beginAtZero: true, ticks: { precision: 0 } },
          },
  };

  const ChartComponent = { line: Line, bar: Bar, doughnut: Doughnut, pie: Pie }[type] || Line;

  return (
    <div className="admin-chart-card">
      {title && <h3>{title}</h3>}
      <ChartComponent data={data} options={options} />
    </div>
  );
};

export default AdminChart;
