/// <reference types="vite/client" />

interface PuterAIResult {
  src: string;
  result?: Blob;
}

interface Puter {
  quiet?: boolean;
  apiKey?: string;
  ai: {
    txt2img(prompt: string, options?: {
      model?: string;
      image?: Blob;
      image_strength?: number;
    }): Promise<PuterAIResult>;
  };
}

interface Window {
  puter?: Puter;
}
