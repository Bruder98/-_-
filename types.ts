
export interface PromptData {
  goal: string;
  persona: string;
  context: string;
  task: string;
  format: string;
}

export interface FeedbackSections {
  evaluation: string;
  details: string;
  suggestion: string;
}
