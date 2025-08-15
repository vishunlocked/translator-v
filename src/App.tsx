import React, { useState, useCallback } from 'react';
import { ArrowLeftRight, Globe, Sparkles } from 'lucide-react';
import { LanguageSelector } from './components/LanguageSelector';
import { TextArea } from './components/TextArea';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { TranslationService } from './services/translationService';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { languages } from './data/languages';

function App() {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { speak, stop, speaking, supported } = useSpeechSynthesis();

  const handleTranslate = useCallback(async () => {
    if (!sourceText.trim()) return;

    setLoading(true);
    setError(null);
    
    try {
      const result = await TranslationService.translateText(
        sourceText,
        sourceLang,
        targetLang
      );
      setTranslatedText(result.translatedText);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed');
      setTranslatedText('');
    } finally {
      setLoading(false);
    }
  }, [sourceText, sourceLang, targetLang]);

  const handleSwapLanguages = useCallback(() => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  }, [sourceLang, targetLang, sourceText, translatedText]);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  }, []);

  const handleSpeakSource = useCallback(() => {
    if (speaking) {
      stop();
    } else {
      speak(sourceText, sourceLang);
    }
  }, [sourceText, sourceLang, speak, stop, speaking]);

  const handleSpeakTranslated = useCallback(() => {
    if (speaking) {
      stop();
    } else {
      speak(translatedText, targetLang);
    }
  }, [translatedText, targetLang, speak, stop, speaking]);

  // Auto-translate when source text changes (with debounce would be better in production)
  React.useEffect(() => {
    if (sourceText.trim() && sourceText.length > 2) {
      const timeoutId = setTimeout(handleTranslate, 500);
      return () => clearTimeout(timeoutId);
    } else {
      setTranslatedText('');
    }
  }, [sourceText, handleTranslate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Language Translator</h1>
              <p className="text-slate-600 text-sm mt-1">Translate text between multiple languages instantly</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          {/* Language Selectors */}
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <LanguageSelector
                  languages={languages}
                  selectedLanguage={sourceLang}
                  onLanguageChange={setSourceLang}
                  label="From"
                  id="source-lang"
                />
              </div>
              
              <button
                onClick={handleSwapLanguages}
                className="mt-6 p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 group"
                title="Swap languages"
              >
                <ArrowLeftRight className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              </button>
              
              <div className="flex-1">
                <LanguageSelector
                  languages={languages}
                  selectedLanguage={targetLang}
                  onLanguageChange={setTargetLang}
                  label="To"
                  id="target-lang"
                />
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="px-6 pt-4">
              <ErrorMessage 
                message={error} 
                onDismiss={() => setError(null)} 
              />
            </div>
          )}

          {/* Translation Interface */}
          <div className="p-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Source Text */}
              <div>
                <TextArea
                  value={sourceText}
                  onChange={setSourceText}
                  placeholder="Enter text to translate..."
                  label="Source Text"
                  onCopy={() => copyToClipboard(sourceText)}
                  onSpeak={handleSpeakSource}
                  speaking={speaking}
                  supportsSpeech={supported}
                />
              </div>

              {/* Translated Text */}
              <div>
                {loading ? (
                  <LoadingSpinner />
                ) : (
                  <TextArea
                    value={translatedText}
                    placeholder="Translation will appear here..."
                    label="Translated Text"
                    readOnly
                    onCopy={() => copyToClipboard(translatedText)}
                    onSpeak={handleSpeakTranslated}
                    speaking={speaking}
                    supportsSpeech={supported}
                  />
                )}
              </div>
            </div>

            {/* Manual Translate Button */}
            <div className="flex justify-center mt-6">
              <button
                onClick={handleTranslate}
                disabled={!sourceText.trim() || loading}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-medium rounded-lg transition-all duration-200 flex items-center gap-2 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                <Sparkles className="w-4 h-4" />
                {loading ? 'Translating...' : 'Translate'}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-500">
              Powered by MyMemory Translation API • {languages.length} languages supported
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;