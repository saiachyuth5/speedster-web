/**
 * ChatMessage Component
 * Displays a single chat message
 */

export const ChatMessage = ({ message, isUser }) => {
  const messageText = message.content || message.text || '';
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
      <div className={`flex gap-3 max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-teal-600' : 'bg-gradient-to-br from-purple-500 to-pink-500'
        }`}>
          {isUser ? (
            <span className="text-white text-sm font-semibold">You</span>
          ) : (
            <span className="text-white text-sm font-semibold">AI</span>
          )}
        </div>
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-4 py-3 rounded-2xl shadow-sm ${
            isUser 
              ? 'bg-teal-600 text-white rounded-br-none' 
              : 'bg-gray-100 text-gray-800 border border-gray-200 rounded-bl-none'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{messageText}</p>
          </div>
          {message.timestamp && (
            <span className="text-xs text-gray-400 mt-1 px-2">
              {new Date(message.timestamp).toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
