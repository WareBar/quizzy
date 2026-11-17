import { Line } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import "../../lib/chartConfig";

interface LineChartProps {
  labels: string[];
  data: number[];
  primaryColor?: string;
  label?: string;
}

const LineChart: React.FC<LineChartProps> = ({
  labels = [],
  data = [],
  primaryColor = "#6C68D8",
  label = "Points",
}) => {
  const chartData: ChartData<"line"> = {
    labels,
    datasets: [
      {
        label,
        data,
        fill: "origin",
        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return `${primaryColor}1A`;

          const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom,
          );
          gradient.addColorStop(0, `${primaryColor}4D`);
          gradient.addColorStop(1, `${primaryColor}00`);
          return gradient;
        },
        borderColor: primaryColor,
        borderWidth: 4,
        pointBackgroundColor: primaryColor,
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 9,
        pointHoverBackgroundColor: "#fff",
        pointHoverBorderColor: primaryColor,
        pointHoverBorderWidth: 3,
        tension: 0.4, // smooth curve
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio:false,
    plugins: {
      legend: { display: true },
      tooltip: { enabled: true },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `${value}`, // optional formatting
        },
      },
      x: {
        ticks: {
          color: "#333",
        },
        grid:{
          display:false
        }
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default LineChart;