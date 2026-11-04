// app/components/dashboard/core/notifications/NeighborhoodSearch.tsx
"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, X } from "lucide-react";
import { baseurl } from "@/app/utils/config";

interface NeighborhoodType {
  id: number;
  name: string;
}
interface Props {
  token: string;
  selectedId: number | null;
  onSelect: (id: number | null, name?: string) => void;
}

export default function NeighborhoodSearch({
  token,
  selectedId,
  onSelect,
}: Props) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<NeighborhoodType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedName, setSelectedName] = useState("");

  useEffect(() => {
    const delay = setTimeout(async () => {
      if (search.length < 2) {
        setResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const res = await fetch(
          `${baseurl}/admin/building/neighborhood/?name=${search}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500);
    return () => clearTimeout(delay);
  }, [search, token]);

  if (selectedId) {
    return (
      <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg">
        <span className="text-sm font-bold text-emerald-500">
          {selectedName || `محله #${selectedId}`}
        </span>
        <button
          type="button"
          onClick={() => {
            onSelect(null);
            setSelectedName("");
          }}
          className="text-xs text-rose-500 hover:underline"
        >
          تغییر
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="جستجوی نام محله..."
        className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 pr-9 pl-3 text-sm text-fg-primary outline-none focus:border-brand-500"
      />
      {isSearching && (
        <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-500" />
      )}
      {results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border-subtle bg-bg-secondary shadow-lg z-20">
          {results.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onSelect(n.id, n.name);
                setSelectedName(n.name);
                setResults([]);
                setSearch("");
              }}
              className="w-full p-3 text-right text-sm hover:bg-bg-primary border-b border-border-subtle last:border-0"
            >
              {n.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
