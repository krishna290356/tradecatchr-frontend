export default function PaperTradesPanel({ paperTrades, closePaperTrade }) {
  return (
    <div className="trade-card rounded-3xl p-6">
      <h2 className="text-3xl font-black mb-5">Paper Trades</h2>

      <div className="space-y-3">
        {paperTrades.length === 0 ? (
          <p className="text-gray-400">No paper trades yet.</p>
        ) : (
          paperTrades.map((trade) => (
            <div key={trade.id} className="bg-black/40 rounded-2xl p-4 border border-white/10">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{trade.symbol}</h3>
                  <p className="text-sm text-gray-400">{trade.signal}</p>
                  <p className="text-sm text-gray-500 mt-1">Entry: ₹{trade.entry}</p>
                </div>

                <div
                  className={
                    trade.live_pnl >= 0
                      ? "text-green-400 font-bold"
                      : "text-red-400 font-bold"
                  }
                >
                  ₹{trade.live_pnl ?? 0}
                </div>
              </div>

              {trade.status === "OPEN" && (
                <button
                  onClick={() => closePaperTrade(trade)}
                  className="mt-4 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl font-bold"
                >
                  Close Trade
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
