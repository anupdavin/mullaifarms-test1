import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { useAuthStore } from '../../store/authStore';
import { PuppyList } from '../../components/admin/PuppyList';
import { InquiryList } from '../../components/admin/InquiryList';
import { ChatbotToggle } from '../../components/admin/ChatbotToggle';
import { GET_PUPPIES, GET_INQUIRIES } from '../../graphql/queries';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'puppies' | 'inquiries'>('puppies');
  const { data: puppiesData } = useQuery(GET_PUPPIES);
  const { data: inquiriesData } = useQuery(GET_INQUIRIES);

  const puppyCount = puppiesData?.puppies?.length || 0;
  const inquiryCount = inquiriesData?.inquiries?.length || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-6">Admin Dashboard</h1>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold text-blue-800 mb-2">Total Puppies</h3>
            <p className="text-3xl font-bold text-blue-600">{puppyCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold text-green-800 mb-2">Available</h3>
            <p className="text-3xl font-bold text-green-600">
              {puppiesData?.puppies?.filter((p: any) => p.available).length || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold text-purple-800 mb-2">Inquiries</h3>
            <p className="text-3xl font-bold text-purple-600">{inquiryCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold text-gray-800 mb-2">Welcome</h3>
            <p className="text-lg font-semibold text-gray-600">{user?.name}</p>
          </div>
        </div>

        {/* Chatbot Toggle - Admin Only */}
        <div className="mb-6">
          <ChatbotToggle />
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('puppies')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'puppies'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Puppy Management
              </button>
              <button
                onClick={() => setActiveTab('inquiries')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'inquiries'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Customer Inquiries ({inquiryCount})
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {activeTab === 'puppies' ? <PuppyList /> : <InquiryList />}
        </div>
      </div>
    </div>
  );
};

