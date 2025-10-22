/**
 * Chat API Service
 * Handles all chat and conversation-related API calls
 */

import apiClient from './client';
import { supabase } from '../supabaseClient';

/**
 * Send chat message and get AI response
 */
export const sendChatMessage = async (question, runData) => {
  const response = await apiClient.post('/api/chat', {
    question,
    runData,
  });
  return response.data;
};

/**
 * Load conversation for a specific run
 */
export const loadConversation = async (userId, runId) => {
  const { data: conversation, error } = await supabase
    .from('conversations')
    .select('messages')
    .eq('user_id', userId)
    .eq('run_id', runId)
    .single();

  if (error || !conversation?.messages) {
    return [];
  }

  return conversation.messages;
};

/**
 * Create a new conversation
 */
export const createConversation = async (userId, runId, messages = []) => {
  const { data, error } = await supabase
    .from('conversations')
    .insert({
      user_id: userId,
      run_id: runId,
      messages,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Update conversation messages
 */
export const updateConversation = async (conversationId, messages) => {
  const { data, error } = await supabase
    .from('conversations')
    .update({
      messages,
      updated_at: new Date().toISOString(),
    })
    .eq('id', conversationId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};
