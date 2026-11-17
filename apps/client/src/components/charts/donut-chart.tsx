import { Doughnut } from "react-chartjs-2"
import type { ChartData, ChartOptions } from "chart.js"
import "../../lib/chartConfig"

interface DonutChartProps {
  labels: string[]
  data: number[]
  colors: string[]
}

const DonutChart = ({ labels, data, colors }: DonutChartProps) => {
  const chartData: ChartData<"doughnut"> = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 5,
      },
    ],
  }

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${context.parsed}%`,
        },
      },
    },
  }

  return <Doughnut data={chartData} options={options} />
}

export default DonutChart
