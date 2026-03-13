'use client';

import { useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TerminalOutput } from './TerminalOutput';
import { TerminalCursor } from './TerminalCursor';
import { useTerminal } from './useTerminal';
import type { TerminalLine } from '@/types';

interface TerminalSimulatorProps {
  onCommand: (raw: string) => Promise<string | TerminalLine[]> | string | TerminalLine[] | void;
  prompt?: string;
  height?: number | string;
  /** Quick command buttons shown below terminal on mobile */
  quickCommands?: Array<{ label: string; command: string }>;
}

export function TerminalSimulator({
  onCommand,
  prompt = '~/repo',
  height = 280,
  quickCommands,
}: TerminalSimulatorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    lines,
    input,
    setInput,
    isAnimating,
    handleKeyDown,
    runCommand,
    tabSuggestions,
    dismissSuggestions,
    selectSuggestion,
  } = useTerminal({
    onCommand,
    prompt,
  });

  // Dismiss suggestions when clicking outside the terminal
  useEffect(() => {
    if (tabSuggestions.length === 0) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        dismissSuggestions();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [tabSuggestions.length, dismissSuggestions]);

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      selectSuggestion(suggestion);
      // Refocus the input after clicking a suggestion
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [selectSuggestion],
  );

  return (
    <div
      ref={containerRef}
      className="flex flex-col rounded-xl overflow-hidden"
      style={{ height, background: 'var(--terminal-bg)', border: '1px solid var(--border)' }}
    >
      {/* macOS title bar */}
      <div className="flex items-center gap-1.5 px-4 py-2.5 shrink-0" style={{ background: '#161b22', borderBottom: '1px solid #30363d' }}>
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="flex-1 text-center text-[10px] font-mono text-[#8b949e]">
          {prompt} — zsh
        </span>
      </div>

      {/* Output area */}
      <TerminalOutput lines={lines} />

      {/* Input row — relative so the dropdown can position above it */}
      <div className="relative shrink-0">
        {/* Tab completion dropdown */}
        <AnimatePresence>
          {tabSuggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.12 }}
              className="absolute bottom-full left-0 right-0 z-10 mx-3 mb-1 max-h-40 overflow-y-auto rounded-lg"
              style={{
                background: '#161b22',
                border: '1px solid #30363d',
                boxShadow: '0 -4px 16px rgba(0,0,0,0.4)',
              }}
            >
              {tabSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer"
                  style={{ color: '#e4e4e7' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(34,197,94,0.1)';
                    e.currentTarget.style.color = '#22c55e';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#e4e4e7';
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="flex items-center gap-2 px-4 py-2.5 border-t"
          style={{ borderColor: '#30363d', background: '#0d1117' }}
          onClick={() => inputRef.current?.focus()}
        >
          <span className="font-mono text-xs shrink-0" style={{ color: '#22c55e' }}>
            {prompt} $
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isAnimating}
            className="flex-1 bg-transparent font-mono text-xs outline-none"
            style={{ color: '#e4e4e7', caretColor: 'transparent' }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <TerminalCursor />
        </div>
      </div>

      {/* Quick commands (shown on mobile / always if provided) */}
      {quickCommands && quickCommands.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 py-2.5 shrink-0 border-t" style={{ borderColor: '#30363d', background: '#0d1117' }}>
          {quickCommands.map(qc => (
            <button
              key={qc.command}
              onClick={() => { runCommand(qc.command); }}
              disabled={isAnimating}
              className="px-2.5 py-1 rounded text-[10px] font-mono cursor-pointer transition-colors disabled:opacity-40"
              style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.25)' }}
            >
              {qc.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
