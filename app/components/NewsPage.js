import { ArrowRight, ShieldCheck } from "lucide-react";

export default function NewsPage({ whyTodayItems, activeSymbol, analyzeStock }) {
  return (
    <div className="tc-copilot-grid">
      <article className="tc-card tc-panel">
        <header>
          <div className="title-with-icon">
            <ShieldCheck size={16} />
            <h3>Why Today Matters</h3>
          </div>
          <span className="ai-chip">AI</span>
        </header>
        {whyTodayItems.length === 0 ? (
          <p className="muted">No scanner reasons available yet. Run scanner to populate this card.</p>
        ) : (
          <>
            <ol className="number-list">
              {whyTodayItems.map((item, index) => (
                <li key={`reason-${index}`}>{item}</li>
              ))}
            </ol>
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => analyzeStock(activeSymbol)}
            >
              View Full Analysis <ArrowRight size={14} />
            </button>
          </>
        )}
      </article>
    </div>
  );
}
