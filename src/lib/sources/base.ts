import type { EventRecord, SourceType } from "../types";

export interface SourceAdapter {
  readonly id: string;
  readonly name: string;
  readonly sourceType: SourceType;
  fetchEvents(signal?: AbortSignal): Promise<EventRecord[]>;
}

export interface SourceContext {
  readonly watchlistTickers: string[];
  readonly since?: Date;
}

export interface SourceAdapterFactory {
  create(context: SourceContext): SourceAdapter;
}
