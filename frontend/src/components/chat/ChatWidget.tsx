import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQuery } from '@apollo/client';
import { CHAT } from '../../graphql/mutations';
import { GET_CHATBOT_STATUS } from '../../graphql/queries';

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatMutation] = useMutation(CHAT);

  // Check if chatbot is enabled
  const { data: statusData, refetch: refetchStatus } = useQuery(GET_CHATBOT_STATUS, {
    pollInterval: 5000, // Poll every 5 seconds to check status
  });

  const isEnabled = statusData?.chatbotStatus?.enabled ?? true;

  // Close chat if disabled
  useEffect(() => {
    if (!isEnabled && isOpen) {
      setIsOpen(false);
    }
  }, [isEnabled, isOpen]);

  // Don't render if disabled
  if (!isEnabled) {
    return null;
  }

  const sendMessage = async () => {
    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await chatMutation({
        variables: { message: userMessage },
      });

      const botResponse = response.data?.chat?.response || 'Sorry, I encountered an error. Please try again.';
      setMessages(prev => [...prev, { role: 'bot', text: botResponse }]);

      // Auto-scroll to bottom
      setTimeout(() => {
        const messagesContainer = document.querySelector('.chat-messages');
        if (messagesContainer) {
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
      }, 100);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'bot',
        text: 'Sorry, I encountered an error. Please try again or contact MullaiFarm directly for assistance.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Button - Barking Dog */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-warm-800 dark:bg-warm-700 text-white rounded-full p-4 shadow-2xl hover:bg-warm-700 dark:hover:bg-warm-600 z-50 w-16 h-16 flex items-center justify-center text-3xl overflow-hidden"
        whileHover={{ scale: 1.1, rotate: [0, -5, 5, -5, 0] }}
        whileTap={{ scale: 0.95 }}
        animate={{
          boxShadow: [
            '0 10px 25px rgba(139, 115, 85, 0.3)',
            '0 15px 35px rgba(139, 115, 85, 0.5)',
            '0 10px 25px rgba(139, 115, 85, 0.3)',
          ],
        }}
        transition={{
          boxShadow: { duration: 2, repeat: Infinity },
          rotate: { duration: 0.5 }
        }}
      >
        <motion.span
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          🐕
        </motion.span>
        {/* Barking animation indicator */}
        <motion.div
          className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [1, 0.5, 1],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      </motion.button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white dark:bg-warm-800 rounded-lg shadow-2xl flex flex-col z-50">
          {/* Header */}
          <div className="bg-warm-800 dark:bg-warm-700 text-white p-4 rounded-t-lg flex justify-between items-center">
            <h3 className="font-bold">MullaiFarm Assistant</h3>
            <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200 dark:hover:text-warm-300">✕</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-messages">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 dark:text-warm-300 mt-4">
                <p className="text-lg font-semibold mb-2">👋 Welcome to MullaiFarm!</p>
                <p className="text-sm mb-4">How can I help you find your perfect puppy companion today?</p>
                <div className="mt-4 text-xs text-gray-400 dark:text-warm-400 space-y-1">
                  <p>💡 Try asking:</p>
                  <p>"Show me puppies under ₹50,000"</p>
                  <p>"Do you deliver to Mumbai/Delhi?"</p>
                  <p>"What documents do you provide?"</p>
                  <p>"Show me Golden Retrievers"</p>
                </div>
              </div>
            )}
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user'
                  ? 'bg-warm-800 dark:bg-warm-700 text-white'
                  : 'bg-gray-100 dark:bg-warm-700 text-gray-800 dark:text-warm-100'
                  }`}>
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-warm-700 text-gray-800 dark:text-warm-100 p-3 rounded-lg">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 dark:bg-warm-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 dark:bg-warm-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 dark:bg-warm-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t dark:border-warm-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask about our puppies..."
                disabled={isLoading}
                className="flex-1 border dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-warm-800 dark:focus:ring-warm-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                onClick={sendMessage}
                disabled={!message.trim() || isLoading}
                className="bg-warm-800 dark:bg-warm-700 text-white px-4 py-2 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
              >
                {isLoading ? '...' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
