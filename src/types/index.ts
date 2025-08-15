export interface Language {
  code: string;
  name: string;
  flag: string;
}

export interface TranslationResponse {
  translatedText: string;
  sourceLanguage?: string;
}

export interface TranslationError {
  message: string;
  code?: string;
}