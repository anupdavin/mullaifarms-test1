import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CHATBOT_STATUS } from '../../graphql/queries';
import { TOGGLE_CHATBOT } from '../../graphql/mutations';
import { FaRobot, FaPowerOff, FaPlay } from 'react-icons/fa';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export const ChatbotToggle: React.FC = () => {
  const { data, loading, refetch } = useQuery(GET_CHATBOT_STATUS);
  const [toggleChatbot, { loading: toggling }] = useMutation(TOGGLE_CHATBOT, {
    refetchQueries: [{ query: GET_CHATBOT_STATUS }],
  });
  
  const isEnabled = data?.chatbotStatus?.enabled ?? true;
  const [isToggling, setIsToggling] = useState(false);
  
  const handleToggle = async () => {
    if (isToggling || toggling) return;
    
    setIsToggling(true);
    try {
      const newState = !isEnabled;
      await toggleChatbot({
        variables: { enabled: newState },
      });
      
      toast.success(
        `Chatbot ${newState ? 'enabled' : 'disabled'} successfully!`,
        {
          icon: newState ? '🤖' : '🔇',
          duration: 3000,
        }
      );
      
      // Refetch to update UI
      await refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to toggle chatbot');
    } finally {
      setIsToggling(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md p-6 border-2 border-gray-200"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-full ${isEnabled ? 'bg-green-100' : 'bg-gray-100'}`}>
            <FaRobot className={`text-2xl ${isEnabled ? 'text-green-600' : 'text-gray-400'}`} />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-lg">Chatbot Assistant</h3>
            <p className="text-sm text-gray-600">
              {isEnabled ? 'Currently active and visible to users' : 'Currently disabled and hidden from users'}
            </p>
          </div>
        </div>
        
        <motion.button
          onClick={handleToggle}
          disabled={loading || isToggling || toggling}
          className={`relative flex items-center gap-3 px-6 py-3 rounded-lg font-semibold transition-all ${
            isEnabled
              ? 'bg-red-50 text-red-700 hover:bg-red-100 border-2 border-red-200'
              : 'bg-green-50 text-green-700 hover:bg-green-100 border-2 border-green-200'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading || isToggling || toggling ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              <span>Updating...</span>
            </div>
          ) : (
            <>
              {isEnabled ? (
                <>
                  <FaPowerOff />
                  <span>Turn Off</span>
                </>
              ) : (
                <>
                  <FaPlay />
                  <span>Turn On</span>
                </>
              )}
            </>
          )}
        </motion.button>
      </div>
      
      {/* Status Indicator */}
      <div className="mt-4 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
        <span className="text-xs text-gray-600">
          Status: <strong>{isEnabled ? 'ENABLED' : 'DISABLED'}</strong>
        </span>
      </div>
    </motion.div>
  );
};

