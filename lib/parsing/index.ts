import { globalVoicesParser } from "@/lib/parsing/global-voices";
import type { SourceParser } from "@/lib/parsing/types";

/** Keys match `sources.parser_strategy`. */
const parsers = new Map<string, SourceParser>([
  ["global-voices", globalVoicesParser],
]);

export function getParser(strategy: string | null): SourceParser | undefined {
  return strategy ? parsers.get(strategy) : undefined;
}
