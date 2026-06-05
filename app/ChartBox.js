"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
} from "lightweight-charts";
import { fetchCandles } from "@/lib/api/tradecatchrApi";

export default function ChartBox({ symbol }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!symbol) return;

    let chart;

    async function loadChart() {
      const data = await fetchCandles(symbol);

      if (!data.candles || !chartRef.current) return;

      chartRef.current.innerHTML = "";

      chart = createChart(chartRef.current, {
        width: chartRef.current.clientWidth,
        height: 360,
        layout: {
          background: { color: "#050816" },
          textColor: "#d1d5db",
        },
        grid: {
          vertLines: { color: "#111827" },
          horzLines: { color: "#111827" },
        },
      });

      const candleSeries = chart.addSeries(CandlestickSeries);

      candleSeries.setData(data.candles);

      chart.timeScale().fitContent();
    }

    loadChart();

    return () => {
      if (chart) {
        chart.remove();
      }
    };
  }, [symbol]);

  return (
    <div className="w-full rounded-2xl border border-gray-800 bg-[#050816] p-4">
      <div ref={chartRef} />
    </div>
  );
}
