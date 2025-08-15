import { TranslationResponse, TranslationError } from '../types';

const API_URL = 'https://api.mymemory.translated.net/get';

export class TranslationService {
  static async translateText(
    text: string,
    sourceLang: string,
    targetLang: string
  ): Promise<TranslationResponse> {
    if (!text.trim()) {
      throw new Error('Text cannot be empty');
    }

    try {
      const response = await fetch(
        `${API_URL}?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.responseStatus !== 200) {
        throw new Error(data.responseDetails || 'Translation failed');
      }

      return {
        translatedText: data.responseData.translatedText,
        sourceLanguage: sourceLang
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new TranslationError(error.message);
      }
      throw new Error('An unexpected error occurred during translation');
    }
  }
}

class TranslationError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'TranslationError';
    this.code = code;
  }
}