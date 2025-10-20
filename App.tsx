
import React, { useState, useCallback, useRef } from 'react';
import PromptInputForm from './components/PromptInputForm';
import FeedbackDisplay from './components/FeedbackDisplay';
import { getPromptFeedback } from './services/geminiService';
import type { PromptData } from './types';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { RefreshIcon } from './components/icons/RefreshIcon';

const App: React.FC = () => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const submissionRef = useRef<number>(0);

  const handleFormSubmit = useCallback(async (promptData: PromptData) => {
    const currentSubmission = Date.now();
    submissionRef.current = currentSubmission;

    setIsLoading(true);
    setError(null);
    setFeedback(null);
    try {
      const result = await getPromptFeedback(promptData);
      if (submissionRef.current === currentSubmission) {
        setFeedback(result);
      }
    } catch (err) {
      if (submissionRef.current === currentSubmission) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      }
    } finally {
      if (submissionRef.current === currentSubmission) {
        setIsLoading(false);
      }
    }
  }, []);

  const handleCancel = () => {
    submissionRef.current = 0; // Invalidate current submission
    setIsLoading(false);
  };

  const handleReset = () => {
    setFeedback(null);
    setError(null);
    setIsLoading(false);
    submissionRef.current = 0;
    setFormKey(prevKey => prevKey + 1);
  };

  const feedbackContainerClasses = `bg-white rounded-xl shadow-lg p-6 transition-all duration-300 relative ${
    feedback && !isLoading && !error
      ? 'overflow-y-auto max-h-[860px]'
      : 'min-h-[400px] flex items-center justify-center'
  }`;

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center bg-indigo-100 text-indigo-600 rounded-full p-3 mb-4">
            <SparklesIcon className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900">AI 프롬프트 코치</h1>
          <p className="mt-3 text-lg text-slate-600 max-w-2xl mx-auto">
            선생님의 교육 목표 달성을 돕기 위해 프롬프트를 분석하고 개선안을 제안해 드립니다.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 lg:gap-12">
          <div className="mb-8 lg:mb-0">
            <h2 className="text-2xl font-bold mb-4 text-slate-900">프롬프트 초안 작성하기</h2>
            <PromptInputForm key={formKey} onFormSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>

          <div className="sticky top-8 self-start">
            <h2 className="text-2xl font-bold mb-4 text-slate-900">AI 코칭 피드백</h2>
            <div className={feedbackContainerClasses}>
              {feedback && !isLoading && !error && (
                <button 
                  onClick={handleReset} 
                  className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-2 px-3 rounded-lg flex items-center transition-colors text-sm"
                  aria-label="새로 작성하기"
                >
                  <RefreshIcon className="w-5 h-5 mr-2" />
                  새로 작성하기
                </button>
              )}
              {isLoading && (
                <div className="flex flex-col items-center text-slate-500">
                  <svg className="animate-spin h-8 w-8 text-indigo-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="font-medium mb-4">AI 코치가 프롬프트를 분석하고 있습니다...</p>
                  <button onClick={handleCancel} className="bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">
                    분석 중단하기
                  </button>
                </div>
              )}
              {error && (
                <div className="text-center text-red-600">
                  <h3 className="font-bold text-lg mb-2">오류 발생</h3>
                  <p>{error}</p>
                </div>
              )}
              {!isLoading && !error && feedback && (
                <FeedbackDisplay feedback={feedback} />
              )}
              {!isLoading && !error && !feedback && (
                <div className="text-center text-slate-500">
                  <p className="font-medium">프롬프트 초안을 작성하고 '피드백 받기'를 누르면 이곳에 AI의 코칭이 표시됩니다.</p>
                </div>
              )}
            </div>
          </div>
        </main>
        
        <footer className="text-center mt-12 py-6 border-t border-slate-200">
          <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} AI Prompt Coach for Teachers. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
