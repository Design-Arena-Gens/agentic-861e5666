declare module "bidi-js" {
  interface ParagraphInfo {
    start: number;
    end: number;
    level: number;
  }

  interface EmbeddingLevelsResult {
    paragraphs: ParagraphInfo[];
    levels: Uint8Array;
  }

  interface BidiInstance {
    getEmbeddingLevels: (input: string, baseDirection?: "ltr" | "rtl" | "auto") => EmbeddingLevelsResult;
    getReorderedString: (input: string, result: EmbeddingLevelsResult, start?: number, end?: number) => string;
  }

  export default function bidiFactory(): BidiInstance;
}
