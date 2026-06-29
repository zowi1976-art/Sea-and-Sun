"use client";

import { useState, useRef } from "react";
import { UploadCloud, CheckCircle2, AlertTriangle, FileSpreadsheet } from "lucide-react";

interface ImportSummary {
  created: number;
  updated: number;
  archived: number;
  failed: { row: number; errors: string[] }[];
}

export default function ExcelImportPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [archiveMissing, setArchiveMissing] = useState(false);
  const [result, setResult] = useState<ImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setIsUploading(true);
    setError(null);
    setResult(null);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("archiveMissing", String(archiveMissing));

      const res = await fetch("/api/admin/excel-import", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Something went wrong. Please try again.");
      } else {
        setResult(json.summary);
      }
    } catch {
      setError(
        "Couldn't reach the server. Check your connection and try again."
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl text-ink">Update products from Excel</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Upload your spreadsheet to add new products, update prices and
        descriptions, and sync inventory — all at once. No coding needed.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={`mt-6 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          isDragging
            ? "border-gold bg-surface-raised"
            : "border-line hover:border-gold/60"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <UploadCloud className="h-9 w-9 text-gold" />
        <p className="font-medium text-ink">
          Drag your spreadsheet here, or click to choose a file
        </p>
        <p className="text-xs text-ink-muted">Accepts .xlsx and .xls files</p>
      </div>

      <label className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
        <input
          type="checkbox"
          checked={archiveMissing}
          onChange={(e) => setArchiveMissing(e.target.checked)}
          className="h-4 w-4 rounded border-line accent-gold"
        />
        Archive products that were created from a previous Excel upload but
        are missing from this file
      </label>

      {isUploading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-surface-raised px-4 py-3 text-sm text-ink-muted">
          <FileSpreadsheet className="h-5 w-5 animate-pulse text-gold" />
          Reading {fileName} and updating your catalog…
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-ink">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-xl border border-line bg-surface-raised p-5">
          <div className="flex items-center gap-2 text-ink">
            <CheckCircle2 className="h-5 w-5 text-gold" />
            <span className="font-medium">Catalog updated</span>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <dd className="font-display text-2xl text-ink">{result.created}</dd>
              <dt className="text-xs uppercase tracking-wide text-ink-muted">
                New products
              </dt>
            </div>
            <div>
              <dd className="font-display text-2xl text-ink">{result.updated}</dd>
              <dt className="text-xs uppercase tracking-wide text-ink-muted">
                Updated
              </dt>
            </div>
            <div>
              <dd className="font-display text-2xl text-ink">{result.archived}</dd>
              <dt className="text-xs uppercase tracking-wide text-ink-muted">
                Archived
              </dt>
            </div>
          </dl>

          {result.failed.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-sm font-medium text-accent">
                {result.failed.length} row
                {result.failed.length > 1 ? "s" : ""} couldn&apos;t be
                imported:
              </p>
              <ul className="mt-2 space-y-1 text-sm text-ink-muted">
                {result.failed.map((f) => (
                  <li key={f.row}>
                    Row {f.row}: {f.errors.join("; ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
