import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { motion } from 'framer-motion';
import {
    TrendingUp,
    Eye,
    MessageSquare,
    Play,
    Heart,
    Share2,
    Calendar,
    BarChart3,
    ArrowUp,
    ArrowDown
} from 'lucide-react';
import { GET_OVERALL_ANALYTICS, GET_POPULAR_PUPPIES } from '../../graphql/analytics';

export const AnalyticsDashboard: React.FC = () => {
    const [period, setPeriod] = useState(7); // days

    const { data: analyticsData, loading: analyticsLoading } = useQuery(GET_OVERALL_ANALYTICS, {
        variables: { days: period }
    });

    const { data: popularData, loading: popularLoading } = useQuery(GET_POPULAR_PUPPIES, {
        variables: { days: period }
    });

    const analytics = analyticsData?.overallAnalytics;
    const popularPuppies = popularData?.popularPuppies || [];

    const stats = [
        {
            label: 'Total Views',
            value: analytics?.events?.VIEW || 0,
            icon: Eye,
            change: '+12.5%',
            positive: true,
            color: 'from-blue-500 to-blue-600'
        },
        {
            label: 'Inquiries',
            value: analytics?.events?.INQUIRY || 0,
            icon: MessageSquare,
            change: '+8.3%',
            positive: true,
            color: 'from-green-500 to-green-600'
        },
        {
            label: 'Video Plays',
            value: analytics?.events?.VIDEO_PLAY || 0,
            icon: Play,
            change: '+15.2%',
            positive: true,
            color: 'from-purple-500 to-purple-600'
        },
        {
            label: 'Conversion Rate',
            value: `${analytics?.conversionRate || 0}%`,
            icon: TrendingUp,
            change: '-2.1%',
            positive: false,
            color: 'from-amber-500 to-amber-600'
        }
    ];

    const eventTypes = [
        { label: 'Wishlist Adds', value: analytics?.events?.WISHLIST_ADD || 0, icon: Heart, color: 'text-red-600' },
        { label: 'Shares', value: analytics?.events?.SHARE || 0, icon: Share2, color: 'text-blue-600' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <BarChart3 className="w-10 h-10 text-amber-600" />
                            Analytics Dashboard
                        </h1>
                        <p className="text-gray-600">Track your puppy marketplace performance</p>
                    </div>

                    {/* Period Selector */}
                    <div className="flex gap-2 bg-white rounded-lg p-1 shadow-md">
                        {[7, 30, 90].map((days) => (
                            <button
                                key={days}
                                onClick={() => setPeriod(days)}
                                className={`px-4 py-2 rounded-md font-semibold transition-all ${period === days
                                        ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {days} Days
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                                    <stat.icon className="w-6 h-6 text-white" />
                                </div>
                                <div className={`flex items-center gap-1 text-sm font-semibold ${stat.positive ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                    {stat.positive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                    {stat.change}
                                </div>
                            </div>
                            <h3 className="text-sm font-medium text-gray-600 mb-1">{stat.label}</h3>
                            <p className="text-3xl font-bold text-gray-900">{stat.value.toLocaleString()}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Secondary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {eventTypes.map((event, index) => (
                        <motion.div
                            key={event.label}
                            initial={{ opacity: 0, x: index === 0 ? -20 : 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white rounded-2xl shadow-lg p-6"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-gray-100 rounded-xl">
                                    <event.icon className={`w-8 h-8 ${event.color}`} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-medium text-gray-600">{event.label}</h3>
                                    <p className="text-3xl font-bold text-gray-900">{event.value}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Popular Puppies */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-2xl shadow-lg p-6"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <TrendingUp className="w-6 h-6 text-amber-600" />
                        <h2 className="text-2xl font-bold text-gray-900">Most Popular Puppies</h2>
                    </div>

                    {popularLoading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : popularPuppies.length > 0 ? (
                        <div className="space-y-3">
                            {popularPuppies.slice(0, 10).map((puppy: any, index: number) => (
                                <div
                                    key={puppy.puppyId}
                                    className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-white ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                                                index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' :
                                                    index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                                                        'bg-gradient-to-br from-amber-600 to-orange-600'
                                            }`}>
                                            #{index + 1}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">Puppy #{puppy.puppyId}</p>
                                            <p className="text-sm text-gray-600">Most viewed in last {period} days</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-amber-700 font-semibold">
                                        <Eye className="w-5 h-5" />
                                        {puppy.views} views
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p>No data available for this period</p>
                        </div>
                    )}
                </motion.div>

                {/* Insights */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-gradient-to-br from-amber-600 to-orange-600 rounded-2xl shadow-lg p-6 text-white"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <Calendar className="w-6 h-6" />
                        <h2 className="text-2xl font-bold">Key Insights</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <p className="text-amber-100 text-sm mb-1">Total Engagement</p>
                            <p className="text-3xl font-bold">
                                {((analytics?.events?.VIEW || 0) +
                                    (analytics?.events?.VIDEO_PLAY || 0) +
                                    (analytics?.events?.WISHLIST_ADD || 0)).toLocaleString()}
                            </p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <p className="text-amber-100 text-sm mb-1">Avg. Conversion</p>
                            <p className="text-3xl font-bold">{analytics?.conversionRate || 0}%</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <p className="text-amber-100 text-sm mb-1">Period</p>
                            <p className="text-3xl font-bold">{period} Days</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
