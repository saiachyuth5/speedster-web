/**
 * useChat Hook
 * Manages chat conversation state and operations
 */

import { useState, useCallback, useEffect } from 'react';
import { chatApi } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { CHAT_ROLES } from '../config/constants';

export const useChat = (runId) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Load conversation for the current run
   */
  const loadConversation = useCallback(async () => {
    if (!user || !runId) return;

    try {
      setLoading(true);
      const conversationMessages = await chatApi.loadConversation(user.id, runId);
      
      if (conversationMessages.length > 0) {
        console.log(`✅ Loaded ${conversationMessages.length} messages from conversation`);
        setMessages(conversationMessages);
      } else {
        console.log('📝 No existing conversation found, starting fresh');
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to load conversation:', err);
      setError(err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [user, runId]);

  /**
   * Send a message and get AI response
   */
  const sendMessage = useCallback(async (messageText, runData) => {
    if (!messageText.trim() || !runData) return;

    const userMessage = { 
      role: CHAT_ROLES.USER, 
      content: messageText 
    };
    
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    setError(null);

    try {
      const response = await chatApi.sendChatMessage(messageText, runData);

      const aiMessage = {
        role: CHAT_ROLES.ASSISTANT,
        content: response.answer,
      };

      setMessages(prev => [...prev, aiMessage]);
      console.log('✅ Message sent and conversation updated');
      
      return aiMessage;
    } catch (err) {
      console.error('Chat API error:', err);
      setError(err);
      
      const errorMessage = {
        role: CHAT_ROLES.ASSISTANT,
        content: 'Sorry, I encountered an error processing your message. Please try again.',
      };
      
      setMessages(prev => [...prev, errorMessage]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Clear conversation
   */
  const clearConversation = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  /**
   * Load conversation when runId changes
   */
  useEffect(() => {
    if (runId) {
      loadConversation();
    }
  }, [runId, loadConversation]);

  return {
    messages,
    loading,
    error,
    sendMessage,
    clearConversation,
    loadConversation,
  };
};
