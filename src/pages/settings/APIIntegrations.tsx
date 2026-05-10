
import React, { useState } from 'react';
import { Copy } from 'iconsax-reactjs';

const APIIntegrations: React.FC = () => {
    const [apiKeys] = useState([
        { id: 1, key: 'sk-************abcd', type: 'Secret Key' },
        { id: 2, key: 'pk-************efgh', type: 'Public Key' },
    ]);

    const [usageData] = useState([
        { day: 'Monday', requests: 200 },
        { day: 'Tuesday', requests: 320 },
        { day: 'Wednesday', requests: 360 },
        { day: 'Thursday', requests: 390 },
        { day: 'Friday', requests: 310 },
    ]);

    const integrations = [
        { name: 'Gmail', description: 'Sync emails and contacts', connected: true, icon: '📧' },
        { name: 'Google Calendar', description: 'Schedule meetings and events', connected: false, icon: '📅' },
        { name: 'LinkedIn', description: 'Import leads from LinkedIn', connected: true, icon: '💼' },
        { name: 'Slack', description: 'Get notifications in Slack', connected: false, icon: '💬' },
        { name: 'Zapier', description: 'Connect to 5000+ apps', connected: false, icon: '⚡' },
    ];

    const maxRequests = Math.max(...usageData.map(d => d.requests));

    const handleRevoke = (id: number) => {
        console.log('Revoke key:', id);
    };

    const handleGenerate = () => {
        console.log('Generate new key');
    };

    return (
        <div className="space-y-6">
            {/* Integrations Section - FIRST */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 mb-6">External system integrations</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {integrations.map(integration => (
                        <div key={integration.name} className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-300 transition">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="text-3xl">{integration.icon}</div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{integration.name}</h3>
                                        <p className="text-sm text-gray-600">{integration.description}</p>
                                    </div>
                                </div>
                            </div>
                            <button
                                className={`w-full py-2 rounded-lg font-medium transition ${
                                    integration.connected
                                        ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                                        : 'bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700'
                                }`}
                            >
                                {integration.connected ? 'Disconnect' : 'Connect'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* API Key Management */}
            <div className="pt-6 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">API Key Management</h2>

                <div className="space-y-3 mb-6">
                    {apiKeys.map(apiKey => (
                        <div
                            key={apiKey.id}
                            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                        >
                            <div className="flex items-center gap-3">
                                <button className="text-gray-600 hover:text-gray-900">
                                    <Copy size={18} />
                                </button>
                                <span className="font-mono text-sm text-gray-700">{apiKey.key}</span>
                            </div>
                            <button
                                onClick={() => handleRevoke(apiKey.id)}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition text-sm font-medium"
                            >
                                Revoke
                            </button>
                        </div>
                    ))}
                </div>

                <button
                    onClick={handleGenerate}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                >
                    Generate Key
                </button>
            </div>

            {/* Usage Analytics */}
            <div className="pt-6 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Usage Analytics</h2>

                <div className="h-64 flex items-end justify-between gap-2">
                    {usageData.map(data => (
                        <div key={data.day} className="flex-1 flex flex-col items-center">
                            <div
                                className="w-full bg-teal-500 rounded-t-lg relative group cursor-pointer hover:bg-teal-600 transition"
                                style={{ height: `${(data.requests / maxRequests) * 100}%` }}
                            >
                                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                    {data.day}
                                    <br />
                                    API Requests: {data.requests}
                                </div>
                            </div>
                            <p className="text-xs text-gray-600 mt-2">{data.day}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI Recommendations */}
            <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-3">AI Recommendations</h3>
                <p className="text-sm text-gray-700">
                    AI detected an increase in API requests during peak hours (12 PM - 2 PM). Consider
                    scaling server capacity for optimal performance.
                </p>
            </div>
        </div>
    );
};

export default APIIntegrations;