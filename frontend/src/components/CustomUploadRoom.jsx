import React from 'react';

/**
 * CustomUploadRoom
 * Form for uploading custom review CSVs with automatic schema normalizer guidance.
 */
const CustomUploadRoom = ({
  customNameA,
  setCustomNameA,
  customNameB,
  setCustomNameB,
  fileA,
  setFileA,
  fileB,
  setFileB,
  onFileSelect,
}) => {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Company A */}
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-neutral-850 hover:border-[#D4AF37]/40 transition-all">
          <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] mb-3">
            Company A Reviews (CSV)
          </span>
          <input
            type="text"
            placeholder="Company Name (e.g. Nike)"
            value={customNameA}
            onChange={(e) => setCustomNameA(e.target.value)}
            className="w-full mb-3 px-3 py-2 bg-black border border-neutral-800 rounded-lg text-sm text-white focus:outline-none focus:border-[#D4AF37]"
          />
          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-[#D4AF37]/60 rounded-xl cursor-pointer bg-black/40 transition-colors">
            <span className="text-xs font-mono text-neutral-400 text-center">
              {fileA ? (
                <span className="text-[#D4AF37] font-bold block">
                  {fileA.name} ({(fileA.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              ) : (
                'Drop Company A CSV file here or click to browse'
              )}
            </span>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => onFileSelect(e.target.files[0], 'A')}
              className="hidden"
            />
          </label>
          {fileA && (
            <button
              type="button"
              onClick={() => setFileA(null)}
              className="mt-2 text-[10px] text-red-400 hover:underline"
            >
              Remove file
            </button>
          )}
        </div>

        {/* Company B */}
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-neutral-850 hover:border-[#D4AF37]/40 transition-all">
          <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] mb-3">
            Company B Reviews (CSV)
          </span>
          <input
            type="text"
            placeholder="Company Name (e.g. Adidas)"
            value={customNameB}
            onChange={(e) => setCustomNameB(e.target.value)}
            className="w-full mb-3 px-3 py-2 bg-black border border-neutral-800 rounded-lg text-sm text-white focus:outline-none focus:border-[#D4AF37]"
          />
          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-[#D4AF37]/60 rounded-xl cursor-pointer bg-black/40 transition-colors">
            <span className="text-xs font-mono text-neutral-400 text-center">
              {fileB ? (
                <span className="text-[#D4AF37] font-bold block">
                  {fileB.name} ({(fileB.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              ) : (
                'Drop Company B CSV file here or click to browse'
              )}
            </span>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => onFileSelect(e.target.files[0], 'B')}
              className="hidden"
            />
          </label>
          {fileB && (
            <button
              type="button"
              onClick={() => setFileB(null)}
              className="mt-2 text-[10px] text-red-400 hover:underline"
            >
              Remove file
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 p-3 rounded-lg bg-black border border-neutral-900 text-[11px] font-mono text-neutral-400 flex items-center justify-between">
        <span>Agentic Normalizer auto-maps: Text, Ratings & Dates</span>
        <span className="text-[#D4AF37]">Max 15 MB per file</span>
      </div>
    </div>
  );
};

export default CustomUploadRoom;

