/**
 * ChatContainer Component
 * Main chat interface container
 */

import { useRef, useEffect } from 'react';
import { MessageSquare, Loader } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { QuickActions } from './QuickActions';
import { CHAT_ROLES } from '../../config/constants';

export const ChatContainer = ({ 
  messages, 
  onSendMessage, 
  loading, 
  runData 
}) => {
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleQuickAction = (message) => {
    onSendMessage(message, runData);
  };

  const handleSend = (message) => {
    onSendMessage(message, runData);
  };

  return (
    <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl p-8 border border-teal-200 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-teal-600 p-2 rounded-lg mr-3">
            <MessageSquare className="text-white" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-xl">AI Coach Chat</h3>
            <p className="text-sm text-gray-600">Ask anything about your run</p>
          </div>
        </div>
        {messages.length > 0 && (
          <span className="text-sm text-teal-600 font-medium bg-white px-3 py-1 rounded-full">
            {messages.length} messages
          </span>
        )}
      </div>
      
      <div className="bg-white rounded-xl p-4 mb-4 max-h-96 overflow-y-auto shadow-inner chat-scroll" style={{ minHeight: '200px' }}>
        {messages.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <div className="bg-teal-100 p-4 rounded-full mb-4">
              <MessageSquare className="text-teal-600" size={32} />
            </div>
            <p className="text-gray-600 mb-2 font-medium">Start a conversation</p>
            <p className="text-sm text-gray-500 max-w-md">
              Ask about your pace, heart rate, form, or get tips for improvement
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <ChatMessage 
                key={idx} 
                message={msg} 
                isUser={msg.role === CHAT_ROLES.USER} 
              />
            ))}
            {loading && (
              <div className="flex justify-start animate-fadeIn">
                <div className="flex gap-3 max-w-[80%]">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500">
                    <span className="text-white text-sm font-semibold">AI</span>
                  </div>
                  <div className="bg-gray-100 border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
                    <div className="flex items-center gap-2">
                      <Loader className="animate-spin text-teal-600" size={16} />
                      <span className="text-sm text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>
      
      <ChatInput 
        onSend={handleSend} 
        loading={loading} 
        disabled={!runData}
      />
      
      {messages.length === 0 && (
        <QuickActions onActionClick={handleQuickAction} />
      )}
    </div>
  );
};
