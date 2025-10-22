/**
 * ChatInput Component
 * Input field for sending chat messages
 */

import { useState } from 'react';
import { MessageSquare, Loader } from 'lucide-react';

export const ChatInput = ({ onSend, loading, disabled }) => {
  const [input, setInput] = useState('');

  const handleSubmit = () => {
    if (input.trim() && !loading) {
      onSend(input);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex gap-3">
      <div className="flex-1 relative">
        <input
          type="text"
          placeholder="Ask about your pace, form, heart rate, or training tips..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
          disabled={disabled || loading}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          <MessageSquare size={20} />
        </div>
      </div>
      <button
        onClick={handleSubmit}
        disabled={!input.trim() || loading || disabled}
        className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-8 py-3 rounded-xl hover:from-teal-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-sm hover:shadow-md flex items-center gap-2"
      >
        {loading ? (
          <>
            <Loader className="animate-spin" size={20} />
            Sending...
          </>
        ) : (
          <>
            Send
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </>
        )}
      </button>
    </div>
  );
};
