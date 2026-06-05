export default function AnalyzeStockPanel({
  selectedSymbol,
  setSelectedSymbol,
  analyzeStock,
  analysisLoading,
  analysis,
}) {
  return (
    <div className="trade-card rounded-3xl p-6">
      <h2 className="text-3xl font-black mb-5">Analyze Stock</h2>

      <input
        value={selectedSymbol}
        onChange={(e) => setSelectedSymbol(e.target.value)}
        placeholder="RELIANCE.NS"
        className="trade-input w-full rounded-2xl px-4 py-4 outline-none mb-4"
      />

      <button
        onClick={() => analyzeStock(selectedSymbol)}
        className="trade-gradient-bg w-full py-4 rounded-2xl font-bold"
      >
        Analyze
      </button>

      {analysisLoading && <p className="text-gray-400 mt-4">Analyzing...</p>}

      {analysis && (
        <div className="mt-5 space-y-4">
          <div className="bg-black/40 border border-white/10 rounded-2xl p-4">
            <p className="text-gray-400">Final Decision</p>

            <h3
              className={
                analysis.final_decision === "BUY"
                  ? "text-green-400 text-4xl font-black"
                  : analysis.final_decision === "SELL"
                  ? "text-red-400 text-4xl font-black"
                  : "text-yellow-300 text-4xl font-black"
              }
            >
              {analysis.final_decision}
            </h3>

            <p className="text-sm text-gray-400 mt-2">
              Entry: {analysis.trade_setup?.entry} | SL: {analysis.trade_setup?.stop_loss ?? "-"} | Target: {analysis.trade_setup?.target ?? "-"}
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-4">
            <h3 className="font-bold mb-2">AI Explanation</h3>
            <p className="text-gray-300 text-sm whitespace-pre-line">{analysis.ai_explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
