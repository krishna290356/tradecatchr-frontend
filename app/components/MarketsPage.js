import { Dna } from "lucide-react";

export default function MarketsPage({ marketDNA }) {
  return (
    <div className="tc-copilot-grid">
      <article className="tc-card tc-panel">
        <header>
          <div className="title-with-icon">
            <Dna size={16} />
            <h3>Market DNA</h3>
          </div>
          <span className="ai-chip">AI</span>
        </header>
        {!marketDNA ? (
          <p className="muted">Run scanner to calculate Market DNA</p>
        ) : (
          <div className="market-dna-layout">
            <div className="dna-visual">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="dna-grid">
              <p>Momentum <strong>{marketDNA.momentum}%</strong></p>
              <p>Trend Strength <strong>{marketDNA.trendStrength}%</strong></p>
              <p>Volatility Proxy <strong>{marketDNA.volatilityProxy}%</strong></p>
              <p>Liquidity Proxy <strong>{marketDNA.liquidityProxy}%</strong></p>
              <p>Risk Appetite <strong>{marketDNA.riskAppetite}%</strong></p>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
