import { create } from 'zustand';

export interface Analysis {
  id: number;
  originalContent: string;
  contentType: string;
  intent: string;
  audiences: string[];
  tone: string;
  scores: {
    hook: number;
    clarity: number;
    retention: number;
    viral: number;
    authenticity: number;
  };
  weakPoints: any[];
  aiPatterns: any[];
  hooks?: string[];
  optimizedVersion?: string;
  postingStrategy?: any;
  formatSuggestion?: { format: string; reason: string };
}

interface AnalysisStore {
  currentAnalysis: Analysis | null;
  analyses: Analysis[];
  isLoading: boolean;
  error: string | null;
  analyze: (content: string, token: string) => Promise<void>;
  generateHooks: (analysis: Analysis, token: string) => Promise<string[]>;
  generateRewrite: (content: string, token: string) => Promise<string>;
  generateFormat: (content: string, contentType: string, token: string) => Promise<void>;
  generatePostingStrategy: (contentType: string, audience: string, intent: string, token: string) => Promise<void>;
  setCurrentAnalysis: (analysis: Analysis) => void;
  clearError: () => void;
}

export const useAnalysis = create<AnalysisStore>((set, get) => ({
  currentAnalysis: null,
  analyses: [],
  isLoading: false,
  error: null,

  analyze: async (content: string, token: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('http://localhost:3000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const analysis: Analysis = {
        id: data.id,
        originalContent: content,
        contentType: data.contentType,
        intent: data.intent,
        audiences: data.audiences,
        tone: data.tone,
        scores: data.scores,
        weakPoints: data.weakPoints,
        aiPatterns: data.aiPatterns,
      };

      set({ currentAnalysis: analysis, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  generateHooks: async (analysis: Analysis, token: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch('http://localhost:3000/api/hooks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: analysis.originalContent,
          intent: analysis.intent,
          audience: analysis.audiences[0],
          analysisId: analysis.id,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      set((state) => ({
        currentAnalysis: state.currentAnalysis
          ? { ...state.currentAnalysis, hooks: data.hooks }
          : null,
        isLoading: false,
      }));

      return data.hooks;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  generateRewrite: async (content: string, token: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch('http://localhost:3000/api/rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content,
          style: 'human',
          tone: 'conversational',
          analysisId: get().currentAnalysis?.id,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      set((state) => ({
        currentAnalysis: state.currentAnalysis
          ? { ...state.currentAnalysis, optimizedVersion: data.rewritten }
          : null,
        isLoading: false,
      }));

      return data.rewritten;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  generateFormat: async (content: string, contentType: string, token: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch('http://localhost:3000/api/format', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content, contentType }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      set((state) => ({
        currentAnalysis: state.currentAnalysis
          ? { ...state.currentAnalysis, formatSuggestion: data }
          : null,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  generatePostingStrategy: async (contentType: string, audience: string, intent: string, token: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch('http://localhost:3000/api/posting-strategy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contentType, audience, intent }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      set((state) => ({
        currentAnalysis: state.currentAnalysis
          ? { ...state.currentAnalysis, postingStrategy: data }
          : null,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  setCurrentAnalysis: (analysis: Analysis) => set({ currentAnalysis: analysis }),
  clearError: () => set({ error: null }),
}));