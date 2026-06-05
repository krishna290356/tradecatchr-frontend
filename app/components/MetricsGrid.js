export default function MetricsGrid({ portfolio }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
      <div className="trade-card rounded-3xl p-6">
        <p className="text-gray-400 mb-2">Portfolio</p>
        <h2 className="text-4xl font-black">₹{portfolio?.total_pnl ?? 0}</h2>
      </div>

      <div className="trade-card rounded-3xl p-6">
        <p className="text-gray-400 mb-2">Win Rate</p>
        <h2 className="text-4xl font-black text-green-400">{portfolio?.win_rate ?? 0}%</h2>
      </div>

      <div className="trade-card rounded-3xl p-6">
        <p className="text-gray-400 mb-2">Open Trades</p>
        <h2 className="text-4xl font-black">{portfolio?.open_trades ?? 0}</h2>
      </div>

      <div className="trade-card rounded-3xl p-6">
        <p className="text-gray-400 mb-2">AI Scanner</p>
        <h2 className="text-4xl font-black text-green-400">ACTIVE</h2>
      </div>
    </div>
  );
}
