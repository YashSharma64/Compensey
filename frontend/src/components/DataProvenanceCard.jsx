import React from 'react';

/**
 * DataProvenanceCard
 * Displays verified row counts, date spans, and clickable Kaggle source links.
 */
const DataProvenanceCard = ({ audit, companyA, companyB, winner }) => {
  if (!audit) return null;

  const infoA = audit.company_a || {};
  const infoB = audit.company_b || {};

  const formatRows = (rows) => {
    if (!rows) return '0 reviews';
    const num = Number(rows);
    return isNaN(num) ? `${rows} reviews` : `${num.toLocaleString()} verified reviews`;
  };

  const formatDateRange = (start, end) => {
    if (!start && !end) return 'Temporal span: Continuous sample';
    if (start && end) return `${start} → ${end}`;
    return start || end;
  };

  const renderCompanyBlock = (info, name) => {
    const isWinner = name === winner;
    const hasUrl = Boolean(info.dataset_url);

    return (
      <div className="p-3.5 rounded-xl bg-[#080808] border border-neutral-850/80 hover:border-neutral-700/60 transition-all">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${isWinner ? 'bg-[#D4AF37]' : 'bg-neutral-600'}`} />
            <span className={`text-xs font-bold uppercase tracking-wider ${isWinner ? 'text-[#D4AF37]' : 'text-neutral-300'}`}>
              {name}
            </span>
          </div>
          <span className="text-[10px] font-mono font-semibold text-neutral-400">
            {formatRows(info.clean_rows)}
          </span>
        </div>

        <div className="space-y-1.5 text-[10px] font-mono">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-neutral-500 uppercase">Horizon:</span>
            <span className="text-neutral-300 font-medium">{formatDateRange(info.date_start, info.date_end)}</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-neutral-900 text-neutral-400">
            <span className="text-neutral-500 uppercase">Dataset:</span>
            {hasUrl ? (
              <a
                href={info.dataset_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#D4AF37] hover:text-[#F7E7C4] hover:underline transition-colors max-w-[200px] truncate"
                title={`Open ${info.dataset_ref || 'dataset'} on Kaggle`}
              >
                <span className="truncate">{info.dataset_ref || 'Kaggle Dataset'}</span>
                <span className="text-xs shrink-0">↗</span>
              </a>
            ) : (
              <span className="text-neutral-400 truncate max-w-[200px]" title={info.dataset_ref}>
                {info.dataset_ref || 'Custom Upload'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const getSourceBadge = () => {
    if (audit.source_type === 'kaggle') return 'Live Kaggle REST Ingestion';
    if (audit.source_type === 'custom_upload') return 'Custom Data Room Upload';
    return 'Curated Benchmark Repository';
  };

  return (
    <div className="w-full bg-[#0A0A0A] border border-neutral-850 rounded-xl p-4 text-xs font-mono mb-5 shadow-inner">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-900">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.4)]" />
          <h4 className="font-['Cinzel'] text-[11px] uppercase tracking-[0.18em] font-bold text-[#D4AF37]">
            Dataset Provenance Ledger
          </h4>
        </div>
        <span className="text-[9px] text-neutral-500 uppercase tracking-wider font-mono">
          {getSourceBadge()}
        </span>
      </div>

      <div className="space-y-2.5">
        {renderCompanyBlock(infoA, companyA)}
        {renderCompanyBlock(infoB, companyB)}
      </div>

      {audit.balance_meta?.eval_n && (
        <div className="mt-3 pt-2.5 border-t border-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] font-mono">
          <div className="flex items-center gap-1.5 text-neutral-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
            <span className="text-neutral-500 uppercase">Statistical Parity:</span>
            <span className="text-neutral-200 font-bold">
              {audit.balance_meta.is_balanced
                ? `Equalized Sample (N = ${audit.balance_meta.eval_n.toLocaleString()} each)`
                : `Matched Sample (N = ${audit.balance_meta.eval_n.toLocaleString()})`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-neutral-400">
            <span className="text-neutral-500 uppercase">MoE:</span>
            <span className="text-[#D4AF37] font-semibold">±{audit.balance_meta.margin_of_error}%</span>
            <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-[9px] text-neutral-300 uppercase">
              {audit.balance_meta.confidence_tier}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataProvenanceCard;
