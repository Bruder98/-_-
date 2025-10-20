import React, { useMemo } from 'react';
import type { FeedbackSections } from '../types';

interface FeedbackDisplayProps {
  feedback: string;
}

const parseFeedback = (text: string): FeedbackSections => {
  const sections: FeedbackSections = {
    evaluation: '',
    details: '',
    suggestion: '',
  };

  const evalSplit = text.split('### **2. 구성요소별 상세 피드백**');
  if (evalSplit.length > 1) {
    sections.evaluation = evalSplit[0].replace('### **1. 종합 평가**', '').trim();
    const rest = evalSplit[1];
    
    const detailsSplit = rest.split('### **3. 더 나은 프롬프트 제안**');
    if (detailsSplit.length > 1) {
      sections.details = detailsSplit[0].trim();
      sections.suggestion = detailsSplit[1].trim();
    } else {
      sections.details = rest.trim();
    }
  } else {
    sections.evaluation = text;
  }
  
  return sections;
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6 last:mb-0">
    <h3 className="text-xl font-bold text-slate-800 border-b-2 border-indigo-200 pb-2 mb-3">{title}</h3>
    <div className="prose prose-slate max-w-none prose-ul:list-disc prose-ul:pl-5 prose-li:my-1 space-y-2">
      {children}
    </div>
  </div>
);

const parseInlineMarkdown = (text: string): React.ReactNode => {
  // A simple parser for **bold** text. It splits the string by the bold tags,
  // then reassembles it with <strong> React elements.
  const parts = text.split(/(\*\*.*?\*\*)/g);

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return part;
      })}
    </>
  );
};


const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({ feedback }) => {
  const { evaluation, details, suggestion } = useMemo(() => parseFeedback(feedback), [feedback]);

  const renderFormattedText = (text: string) => {
    return text.split('\n').filter(line => line.trim()).map((line, index) => {
        const trimmedLine = line.trim();

        if (trimmedLine.startsWith('- **')) {
            const content = trimmedLine.substring(4); // Remove '- **'
            const parts = content.split(':**');
            if (parts.length > 1) {
                const title = parts[0];
                const description = parts.slice(1).join(':**').trim();
                return (
                    <p key={index} className="!my-2">
                        <strong className="font-semibold text-slate-700">{title}:</strong>
                        <span> {parseInlineMarkdown(description)}</span>
                    </p>
                );
            }
        }

        if (trimmedLine.startsWith('-')) {
            const content = trimmedLine.substring(1).trim();
            return (
              <div key={index} className="flex !my-2">
                <span className="mr-2 text-indigo-500 pt-1 select-none">•</span>
                <span className="flex-1">{parseInlineMarkdown(content)}</span>
              </div>
            );
        }

        return <p key={index} className="!my-2">{parseInlineMarkdown(trimmedLine)}</p>;
    });
  };

  return (
    <div className="w-full text-left animate-fade-in">
      {evaluation && (
        <Section title="1. 종합 평가">
          {renderFormattedText(evaluation)}
        </Section>
      )}
      {details && (
        <Section title="2. 구성요소별 상세 피드백">
          {renderFormattedText(details)}
        </Section>
      )}
      {suggestion && (
        <Section title="3. 더 나은 프롬프트 제안">
          <pre className="bg-slate-100 p-4 rounded-lg whitespace-pre-wrap font-mono text-sm text-slate-800">
            <code>{suggestion.replace(/```/g, '').trim()}</code>
          </pre>
        </Section>
      )}
    </div>
  );
};

export default FeedbackDisplay;
