/* Mirrors supabase/schema.sql. Update both together. */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SentimentLabel = "positive" | "neutral" | "negative";
export type Language = "en" | "fr";
export type BiasLabel = "left" | "center" | "right" | "mixed" | "unclear";
export type LogPipeline = "scrape" | "analyze" | "cron";
export type LogLevel = "info" | "warn" | "error";

type SourceRow = {
  id: string;
  name: string;
  listing_url: string;
  parser_strategy: string | null;
  language: Language;
  is_active: boolean;
  logo_url: string | null;
  created_at: string;
};

type ArticleRow = {
  id: string;
  source_id: string;
  original_url: string;
  canonical_url: string | null;
  title: string;
  image_url: string;
  published_at: string;
  raw_text: string;
  scraped_at: string;
  analyzed_at: string | null;
};

type ArticleAnalysisRow = {
  id: string;
  article_id: string;
  summary: string;
  /** From -1 to 1. */
  sentiment_score: number;
  sentiment_label: SentimentLabel;
  bias_label: BiasLabel;
  /** The three percentages total 100. */
  left_percentage: number;
  center_percentage: number;
  right_percentage: number;
  /** Calculated by Postgres, from -1 (left) to 1 (right). */
  bias_score: number;
  /** From 0 to 1. */
  confidence: number;
  framing_notes: string;
  loaded_terms: string[];
  disclaimer: string;
  model: string;
  /** 1536 numbers as pgvector text, such as "[0.1,0.2]". Null until created. */
  embedding: string | null;
  created_at: string;
};

type LogRow = {
  id: number;
  pipeline: LogPipeline;
  level: LogLevel;
  message: string;
  details: Json;
  created_at: string;
};

/** Columns in Optional have a default or allow null. */
type InsertOf<Row, Optional extends keyof Row> = Omit<Row, Optional> &
  Partial<Pick<Row, Optional>>;

type Table<Row, Insert, Relationships extends Relationship[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Insert>;
  Relationships: Relationships;
};

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type ForeignKey<
  Name extends string,
  Column extends string,
  Target extends string,
  OneToOne extends boolean,
> = {
  foreignKeyName: Name;
  columns: [Column];
  isOneToOne: OneToOne;
  referencedRelation: Target;
  referencedColumns: ["id"];
};

export type Database = {
  public: {
    Tables: {
      sources: Table<
        SourceRow,
        InsertOf<
          SourceRow,
          "id" | "parser_strategy" | "is_active" | "logo_url" | "created_at"
        >
      >;
      articles: Table<
        ArticleRow,
        InsertOf<
          ArticleRow,
          "id" | "canonical_url" | "scraped_at" | "analyzed_at"
        >,
        [ForeignKey<"articles_source_id_fkey", "source_id", "sources", false>]
      >;
      article_analyses: Table<
        ArticleAnalysisRow,
        InsertOf<
          Omit<ArticleAnalysisRow, "bias_score">,
          "id" | "loaded_terms" | "embedding" | "created_at"
        >,
        [
          ForeignKey<
            "article_analyses_article_id_fkey",
            "article_id",
            "articles",
            true
          >,
        ]
      >;
      logs: Table<
        LogRow,
        InsertOf<Omit<LogRow, "id">, "details" | "created_at">
      >;
    };
    Views: Record<never, never>;
    Functions: {
      match_related_articles: {
        Args: {
          current_article_id: string;
          query_embedding: string;
          match_count?: number;
        };
        Returns: { article_id: string; distance: number }[];
      };
    };
  };
};

type Tables = Database["public"]["Tables"];

export type Row<Name extends keyof Tables> = Tables[Name]["Row"];
export type Insert<Name extends keyof Tables> = Tables[Name]["Insert"];
