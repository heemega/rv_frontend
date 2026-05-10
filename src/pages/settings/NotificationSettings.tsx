import React, { useState } from 'react';

const NotificationSettings: React.FC = () => {
    const [settings, setSettings] = useState({
        smartAlerts: false,
        emailNotifications: false,
        pushNotifications: false,
        smsNotifications: false,
        frequency: 'instant',
        userMentions: false,
        newLeads: false,
        leadStatusChanges: false,
    });

    const [notifications] = useState([
        {
            id: 1,
            message: 'Critical deal deadline approaching in 2 hours.',
            time: 'Due: Today',
            priority: 'high',
        },
        {
            id: 2,
            message: 'Pipeline update: 3 new leads added today.',
            time: '1 hour ago',
            priority: 'medium',
        },
        {
            id: 3,
            message: 'Meeting scheduled with client XYZ at 3:00 PM today.',
            time: '1 hour ago',
            priority: 'low',
        },
    ]);

    const handleSave = () => {
        // Save notification settings
    };

    const handleReset = () => {
        setSettings({
            smartAlerts: false,
            emailNotifications: false,
            pushNotifications: false,
            smsNotifications: false,
            frequency: 'instant',
            userMentions: false,
            newLeads: false,
            leadStatusChanges: false,
        });
    };

    return (
        <div className="space-y-6">
            {/* AI Insights Card */}
            <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white">
                <h2 className="text-2xl font-bold mb-3">AI Insights</h2>
                <p className="mb-6">
                    Tip: Activate <span className="font-bold text-yellow-300">Smart Alerts</span> to
                    prioritize what matters most.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <p className="text-4xl font-bold mb-2">85%</p>
                        <p className="text-sm opacity-90">Notifications optimized by AI</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <p className="text-4xl font-bold mb-2">7</p>
                        <p className="text-sm opacity-90">Unread high-priority notifications</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <p className="text-4xl font-bold mb-2">15mins</p>
                        <p className="text-sm opacity-90">Average response time</p>
                    </div>
                </div>
            </div>

            {/* Notification Settings */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="space-y-5">
                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <div>
                            <p className="font-medium text-gray-900">Smart Alerts</p>
                            <p className="text-sm text-gray-600">Prioritize what matters most</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.smartAlerts}
                            onChange={e =>
                                setSettings({ ...settings, smartAlerts: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <p className="font-medium text-gray-900">Email Notifications</p>
                        <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={e =>
                                setSettings({ ...settings, emailNotifications: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <p className="font-medium text-gray-900">Push Notifications</p>
                        <input
                            type="checkbox"
                            checked={settings.pushNotifications}
                            onChange={e =>
                                setSettings({ ...settings, pushNotifications: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <p className="font-medium text-gray-900">SMS Notifications</p>
                        <input
                            type="checkbox"
                            checked={settings.smsNotifications}
                            onChange={e =>
                                setSettings({ ...settings, smsNotifications: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Notification Frequency:
                        </label>
                        <select
                            value={settings.frequency}
                            onChange={e => setSettings({ ...settings, frequency: e.target.value })}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                        >
                            <option value="instant">Instant</option>
                            <option value="hourly">Hourly</option>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <p className="font-medium text-gray-900">Receive notifications for user mentions</p>
                        <input
                            type="checkbox"
                            checked={settings.userMentions}
                            onChange={e =>
                                setSettings({ ...settings, userMentions: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <p className="font-medium text-gray-900">Receive notifications for new lead assignments</p>
                        <input
                            type="checkbox"
                            checked={settings.newLeads}
                            onChange={e =>
                                setSettings({ ...settings, newLeads: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <p className="font-medium text-gray-900">Receive notifications for lead status changes</p>
                        <input
                            type="checkbox"
                            checked={settings.leadStatusChanges}
                            onChange={e =>
                                setSettings({ ...settings, leadStatusChanges: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>




                </div>

                <div className="flex justify-between mt-6">
                    <button
                        onClick={handleSave}
                        className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={handleReset}
                        className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                    >
                        Reset to Default
                    </button>
                </div>
            </div>

            {/* Recent Notifications */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Notifications</h3>
                <div className="space-y-3">
                    {notifications.map(notification => (
                        <div
                            key={notification.id}
                            className={`p-4 rounded-lg border-l-4 ${
                                notification.priority === 'high'
                                    ? 'border-red-500 bg-red-50'
                                    : notification.priority === 'medium'
                                    ? 'border-yellow-500 bg-yellow-50'
                                    : 'border-gray-300 bg-gray-50'
                            }`}
                        >
                            <p className="text-sm text-gray-900 font-medium">
                                {notification.message}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">{notification.time}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NotificationSettings;
