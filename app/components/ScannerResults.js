export default function ScannerResults({
  scanData,
  setSelectedSymbol,
  analyzeStock,
  takePaperTrade,
}) {
  return (
    <div className="trade-card rounded-3xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-black">Scanner Results</h2>
      </div>

      <div className="space-y-4">
        {!scanData ? (
          <p className="text-gray-400">Loading scanner...</p>
        ) : scanData.setups.length === 0 ? (
          <p className="text-yellow-300">No strong setup found right now.</p>
        ) : (
          scanData.setups.map((setup, index) => (
            <div key={index} className="bg-black/40 border border-white/10 rounded-2xl p-5">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold">{setup.symbol}</h3>
                  <p className="text-gray-400 mt-1">{setup.signal}</p>
                </div>

                <button
                  onClick={() => {
                    setSelectedSymbol(setup.symbol);
                    analyzeStock(setup.symbol);
                  }}
                  className="trade-gradient-bg px-5 py-2 rounded-xl font-bold"
                >
                  Analyze
                </button>
              </div>

              <button
                onClick={() => takePaperTrade(setup)}
                className="mt-4 bg-green-600 hover:bg-green-700 px-5 py-2 rounded-xl font-bold"
              >
                Take Trade
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
