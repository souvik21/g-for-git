'use client';

import { useState, useRef, useCallback } from 'react';
import type { TerminalLine, TerminalLineType } from '@/types';
import { parseTerminalCommand, getAutocompleteSuggestions } from '@/lib/utils';

let lineIdCounter = 0;
const newLine = (type: TerminalLineType, content: string): TerminalLine => ({
  id: String(++lineIdCounter),
  type,
  content,
});

interface UseTerminalOptions {
  onCommand: (raw: string) => Promise<string | TerminalLine[]> | string | TerminalLine[] | void;
  prompt?: string;
}

export function useTerminal({ onCommand, prompt = '~/repo' }: UseTerminalOptions) {
  const [lines, setLines] = useState<TerminalLine[]>([
    newLine('info', 'Git Visualized — Interactive Terminal'),
    newLine('info', 'Type git commands to trigger animations. Tab to autocomplete.'),
    newLine('info', ''),
  ]);
  const [input, setInput] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [tabSuggestions, setTabSuggestions] = useState<string[]>([]);
  const historyRef = useRef<string[]>([]);
  const historyIdxRef = useRef(-1);

  const dismissSuggestions = useCallback(() => {
    setTabSuggestions([]);
  }, []);

  const selectSuggestion = useCallback((suggestion: string) => {
    setInput(suggestion + ' ');
    setTabSuggestions([]);
  }, []);

  const addLine = useCallback((type: TerminalLineType, content: string) => {
    setLines(prev => [...prev, newLine(type, content)]);
  }, []);

  const addLines = useCallback((newLines: TerminalLine[]) => {
    setLines(prev => [...prev, ...newLines]);
  }, []);

  const clearTerminal = useCallback(() => {
    setLines([]);
  }, []);

  const runCommand = useCallback(async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    // Dismiss any open suggestions
    setTabSuggestions([]);

    // Echo input
    addLine('input', `${prompt} $ ${trimmed}`);

    // Add to history
    historyRef.current = [trimmed, ...historyRef.current.slice(0, 49)];
    historyIdxRef.current = -1;

    // Handle built-ins
    if (trimmed === 'clear' || trimmed === 'cls') {
      clearTerminal();
      return;
    }
    if (trimmed === 'help') {
      addLine('info', 'Available: git add, git commit, git branch, git merge, git rebase, git reset, git stash, ...');
      return;
    }

    if (isAnimating) {
      addLine('warning', 'Animation in progress — please wait...');
      return;
    }

    setIsAnimating(true);
    try {
      const result = await onCommand(trimmed);
      if (result) {
        if (Array.isArray(result)) {
          addLines(result);
        } else if (typeof result === 'string') {
          addLine('output', result);
        }
      }
    } catch (err) {
      addLine('error', err instanceof Error ? err.message : 'Command failed');
    } finally {
      setIsAnimating(false);
    }
  }, [addLine, addLines, clearTerminal, isAnimating, onCommand, prompt]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
      setInput('');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const suggestions = getAutocompleteSuggestions(input);
      if (suggestions.length === 1) {
        setInput(suggestions[0] + ' ');
        setTabSuggestions([]);
      } else if (suggestions.length > 1) {
        setTabSuggestions(suggestions);
      } else {
        setTabSuggestions([]);
      }
    } else if (e.key === 'Escape') {
      setTabSuggestions([]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setTabSuggestions([]);
      const idx = historyIdxRef.current + 1;
      if (idx < historyRef.current.length) {
        historyIdxRef.current = idx;
        setInput(historyRef.current[idx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setTabSuggestions([]);
      const idx = historyIdxRef.current - 1;
      if (idx < 0) {
        historyIdxRef.current = -1;
        setInput('');
      } else {
        historyIdxRef.current = idx;
        setInput(historyRef.current[idx]);
      }
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault();
      addLine('input', `${prompt} $ ${input}^C`);
      setInput('');
      setIsAnimating(false);
      setTabSuggestions([]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      clearTerminal();
      setTabSuggestions([]);
    }
  }, [input, runCommand, addLine, clearTerminal, prompt]);

  return {
    lines,
    input,
    setInput,
    isAnimating,
    handleKeyDown,
    addLine,
    addLines,
    clearTerminal,
    runCommand,
    tabSuggestions,
    dismissSuggestions,
    selectSuggestion,
  };
}
