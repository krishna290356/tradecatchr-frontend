import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function EquityCurve({ equityCurve }) {
  const chartData = equityCurve?.length
    ? equityCurve
    : [{ trade: 0, equity: 0 }];

  return (
    <div className="tc-card tc-equity-card">
      <h2 className="tc-section-title">Equity Curve</h2>

      <div className="tc-equity-chart-wrap">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
            <XAxis dataKey="trade" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="equity"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}