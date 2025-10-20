
import React, { useState } from 'react';
import type { PromptData } from '../types';
import { TargetIcon } from './icons/TargetIcon';
import { UserIcon } from './icons/UserIcon';
import { InfoIcon } from './icons/InfoIcon';
import { PencilIcon } from './icons/PencilIcon';
import { DocumentIcon } from './icons/DocumentIcon';

interface PromptInputFormProps {
  onFormSubmit: (data: PromptData) => void;
  isLoading: boolean;
}

const tooltips = {
  goal: 'AI를 통해 궁극적으로 얻고 싶은 결과가 무엇인지 정의합니다. 이 프롬프트를 작성하는 이유이자 최종 활용 계획을 의미합니다. (예: 수업 도입용 퀴즈 제작, 가정통신문 초안 작성)',
  persona: 'AI에게 특정 전문가의 역할과 정체성을 부여하는 것입니다. 페르소나를 지정하면 AI의 답변 톤, 어휘, 관점이 달라집니다. (예: 20년 차 화학 교사, 초등학생 눈높이에 맞춘 과학 유튜버)',
  context: 'AI가 과업을 수행하는 데 필요한 배경 정보, 참고 자료, 제약 조건을 제공합니다. 학생 수준, 평가 기준 등 구체적인 정보를 줄수록 결과물의 품질이 높아집니다. (예: 학생 작문 원본, 수업 계획안, 채점 기준표)',
  task: 'AI가 수행해야 할 구체적인 행동을 명확한 동사로 지시하는 것입니다. 복잡한 작업은 단계별로 나누어 지시하면 더 정확한 결과물을 얻을 수 있습니다. (예: 아이디어를 5개 제안해 줘, 표로 비교해 줘)',
  format: 'AI가 결과물을 어떤 구조와 형태(표, 목록 등)로 출력할지 지정하는 것입니다. 원하는 형식을 명시하면 결과물을 재편집 없이 바로 활용할 수 있어 편리합니다. (예: 글머리 기호로 요약, 마크다운 표 형식으로 정리)',
};

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
  <div className="relative flex items-center group ml-2">
    <InfoIcon className="w-5 h-5 text-slate-400 cursor-pointer group-hover:text-indigo-500 transition-colors" />
    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-72 p-3 bg-slate-800 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
      {text}
      <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-800"></div>
    </div>
  </div>
);

const InputField: React.FC<{
  id: keyof PromptData;
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  tooltipText: string;
  isTextArea?: boolean;
}> = ({ id, label, icon, placeholder, value, onChange, tooltipText, isTextArea = false }) => (
  <div className="mb-6">
    <label htmlFor={id} className="flex items-center text-lg font-semibold text-slate-700 mb-2">
      {icon}
      <span className="ml-2">{label}</span>
      <InfoTooltip text={tooltipText} />
    </label>
    {isTextArea ? (
      <textarea
        id={id}
        name={id}
        rows={4}
        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    ) : (
      <input
        type="text"
        id={id}
        name={id}
        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    )}
  </div>
);

const PromptInputForm: React.FC<PromptInputFormProps> = ({ onFormSubmit, isLoading }) => {
  const [promptData, setPromptData] = useState<PromptData>({
    goal: '',
    persona: '',
    context: '',
    task: '',
    format: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPromptData(prevData => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFormSubmit(promptData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg">
      <InputField
        id="goal"
        label="🎯 목표 (Goal)"
        icon={<TargetIcon className="w-6 h-6 text-red-500" />}
        placeholder="예: 학생의 글쓰기 능력 향상을 위한 피드백 초안 생성"
        value={promptData.goal}
        onChange={handleChange}
        tooltipText={tooltips.goal}
      />
      <InputField
        id="persona"
        label="👤 페르소나 (Persona)"
        icon={<UserIcon className="w-6 h-6 text-sky-500" />}
        placeholder="예: 너는 15년 차 중학교 국어 교사야."
        value={promptData.persona}
        onChange={handleChange}
        tooltipText={tooltips.persona}
      />
      <InputField
        id="context"
        label="ℹ️ 맥락 (Context)"
        icon={<InfoIcon className="w-6 h-6 text-amber-500" />}
        placeholder="예: 아래는 학생이 제출한 과제와 채점 기준표야. (자료 붙여넣기)"
        value={promptData.context}
        onChange={handleChange}
        isTextArea
        tooltipText={tooltips.context}
      />
      <InputField
        id="task"
        label="📝 과업 (Task)"
        icon={<PencilIcon className="w-6 h-6 text-green-500" />}
        placeholder="예: 채점 기준에 따라 과제를 평가하고, 학생에게 격려하는 어조로 피드백 초안을 작성해 줘."
        value={promptData.task}
        onChange={handleChange}
        isTextArea
        tooltipText={tooltips.task}
      />
      <InputField
        id="format"
        label="📄 형식 (Format)"
        icon={<DocumentIcon className="w-6 h-6 text-purple-500" />}
        placeholder="예: 결과는 표 형태로 정리하고, 피드백은 글머리 기호를 사용해 3가지로 요약해 줘."
        value={promptData.format}
        onChange={handleChange}
        isTextArea
        tooltipText={tooltips.format}
      />

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-300"
      >
        {isLoading ? '피드백 생성 중...' : '피드백 받기'}
      </button>
    </form>
  );
};

export default PromptInputForm;
