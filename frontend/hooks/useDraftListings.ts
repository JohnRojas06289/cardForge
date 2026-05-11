"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { draftRecordToCard } from "@/lib/utils";
import type { CardWithListing, DraftListingRecord } from "@/types/card";

const STORAGE_KEY = "cardforge-draft-listings";
const EMPTY_DRAFTS: DraftListingRecord[] = [];

let cachedRawDrafts: string | null = null;
let cachedParsedDrafts: DraftListingRecord[] = EMPTY_DRAFTS;

function getDraftSnapshot() {
  if (typeof window === "undefined") return EMPTY_DRAFTS;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRawDrafts) return cachedParsedDrafts;

  cachedRawDrafts = raw;

  if (!raw) {
    cachedParsedDrafts = EMPTY_DRAFTS;
    return cachedParsedDrafts;
  }

  try {
    const parsed = JSON.parse(raw) as DraftListingRecord[];
    cachedParsedDrafts = Array.isArray(parsed) ? parsed : EMPTY_DRAFTS;
  } catch {
    cachedParsedDrafts = EMPTY_DRAFTS;
  }

  return cachedParsedDrafts;
}

function saveDrafts(records: DraftListingRecord[]) {
  const raw = JSON.stringify(records);
  cachedRawDrafts = raw;
  cachedParsedDrafts = records;
  window.localStorage.setItem(STORAGE_KEY, raw);
  window.dispatchEvent(new Event("cardforge-drafts-updated"));
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;

  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("cardforge-drafts-updated", handler);

  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("cardforge-drafts-updated", handler);
  };
}

export function useDraftListings() {
  const records = useSyncExternalStore(subscribe, getDraftSnapshot, () => EMPTY_DRAFTS);

  const cards = useMemo<CardWithListing[]>(() => records.map(draftRecordToCard), [records]);

  const createDraft = useCallback((draft: Omit<DraftListingRecord, "id" | "createdAt">) => {
    const nextRecord: DraftListingRecord = {
      ...draft,
      id: `draft-${crypto.randomUUID()}`,
      createdAt: Date.now(),
    };

    const next = [nextRecord, ...getDraftSnapshot()];
    saveDrafts(next);
    return nextRecord;
  }, []);

  const getDraftById = useCallback((id: string) => {
    return getDraftSnapshot().find((record) => record.id === id);
  }, []);

  return { records, cards, createDraft, getDraftById };
}
