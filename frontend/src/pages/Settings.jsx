import React, { useState } from 'react';
import { Save, Bell, Shield, Server, Zap, CheckCircle2, Mail, Lock, Key, Globe, Plus } from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('engine');
  const [config, setConfig] = useState({
    maxConcurrent: 100,
    timeoutMs: 60000,
    autoArchiveLogs: true,
    archiveDays: 30,
    emailAlerts: true,
    alertEmailAddress: 'admin@halleyx.com',
    slackWebhook: 'https://hooks.slack.com/services/...',
    apiKey: 'hlx_1a2b3c4d5e6f7g8h9i0j',
    rateLimit: 1000,
    ipWhitelist: '192.168.1.1, 10.0.0.0/8'
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'engine', name: 'Engine Config', icon: Server },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security & API', icon: Shield }
  ];

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">System Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage global engine configuration and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Settings Navigation */}
        <div className="col-span-1 border-r border-slate-700/50 pr-6 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.id 
                  ? 'bg-primary-900/30 border border-primary-500/30 text-primary-300' 
                  : 'text-slate-400 hover:bg-slate-800/40'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-3" />
              {tab.name}
            </button>
          ))}
        </div>

        {/* Settings Form */}
        <div className="col-span-1 md:col-span-3">
          <form onSubmit={handleSave} className="space-y-8">
            
            {/* ENGINE TAB */}
            {activeTab === 'engine' && (
              <>
                <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-700/30 flex items-center">
                    <Zap className="w-5 h-5 text-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.8)] mr-2" />
                    <h3 className="font-semibold text-slate-100">Execution Parameters</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Max Concurrent Executions</label>
                        <input 
                          type="number" 
                          value={config.maxConcurrent}
                          onChange={(e) => setConfig({...config, maxConcurrent: parseInt(e.target.value)})}
                          className="w-full max-w-xs border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm"
                        />
                        <p className="mt-1.5 text-xs text-slate-400">Maximum number of workflows that can run simultaneously.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Default Node Timeout (ms)</label>
                        <input 
                          type="number" 
                          value={config.timeoutMs}
                          onChange={(e) => setConfig({...config, timeoutMs: parseInt(e.target.value)})}
                          className="w-full max-w-xs border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm"
                        />
                        <p className="mt-1.5 text-xs text-slate-400">Global timeout applied to automated evaluation steps.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
                  <div className="p-6 space-y-4">
                    <h3 className="font-semibold text-slate-100 border-b border-slate-700/30 pb-3">Data Retention</h3>
                    <div className="flex items-start">
                        <div className="flex items-center h-5">
                          <input
                            type="checkbox"
                            checked={config.autoArchiveLogs}
                            onChange={(e) => setConfig({...config, autoArchiveLogs: e.target.checked})}
                            className="w-4 h-4 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] border-slate-600 rounded focus:ring-primary-500"
                          />
                        </div>
                        <div className="ml-3 text-sm">
                          <label className="font-medium text-slate-300">Auto-Archive Execution Logs</label>
                          <p className="text-slate-400 mt-1">Move completed workflow audits to cold storage to preserve database performance.</p>
                        </div>
                    </div>
                    {config.autoArchiveLogs && (
                      <div className="ml-7 pt-2">
                          <label className="block text-sm font-medium text-slate-300 mb-2">Archive after (days)</label>
                          <input 
                            type="number" 
                            value={config.archiveDays}
                            onChange={(e) => setConfig({...config, archiveDays: parseInt(e.target.value)})}
                            className="w-32 border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm"
                          />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === 'notifications' && (
              <>
                <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-700/30 flex items-center">
                    <Mail className="w-5 h-5 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] mr-2" />
                    <h3 className="font-semibold text-slate-100">Email Alerts</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="flex items-start">
                        <div className="flex items-center h-5">
                          <input
                            type="checkbox"
                            checked={config.emailAlerts}
                            onChange={(e) => setConfig({...config, emailAlerts: e.target.checked})}
                            className="w-4 h-4 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] border-slate-600 rounded focus:ring-primary-500"
                          />
                        </div>
                        <div className="ml-3 text-sm">
                          <label className="font-medium text-slate-300">Enable Alerting</label>
                          <p className="text-slate-400 mt-1">Send a notification when a workflow execution fails or times out.</p>
                        </div>
                    </div>
                    {config.emailAlerts && (
                      <div className="ml-7 pt-2">
                          <label className="block text-sm font-medium text-slate-300 mb-2">Recipient Email Address</label>
                          <input 
                            type="email" 
                            value={config.alertEmailAddress}
                            onChange={(e) => setConfig({...config, alertEmailAddress: e.target.value})}
                            className="w-full max-w-md border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm"
                          />
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-700/30 flex items-center">
                    <Globe className="w-5 h-5 text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)] mr-2" />
                    <h3 className="font-semibold text-slate-100">Webhooks Integration</h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Slack / Teams Webhook URL</label>
                        <input 
                          type="text" 
                          value={config.slackWebhook}
                          onChange={(e) => setConfig({...config, slackWebhook: e.target.value})}
                          className="w-full border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm font-mono text-slate-400"
                          placeholder="https://..."
                        />
                        <p className="mt-1.5 text-xs text-slate-400">Post a real-time message when execution requires manual approval.</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* SECURITY & API TAB */}
            {activeTab === 'security' && (
              <>
                <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-700/30 flex items-center justify-between">
                    <div className="flex items-center">
                      <Key className="w-5 h-5 text-violet-500 mr-2" />
                      <h3 className="font-semibold text-slate-100">API Access</h3>
                    </div>
                    <button type="button" className="text-sm text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] hover:text-primary-300 font-medium flex items-center">
                      <Plus className="w-4 h-4 mr-1" /> Generate New Key
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Active Default Token</label>
                        <div className="flex">
                           <input 
                             type="text" 
                             readOnly
                             value={config.apiKey}
                             className="w-full border-slate-600 rounded-l-lg  focus:border-primary-500 focus:ring-primary-500 text-sm font-mono text-slate-400 bg-slate-800/40"
                           />
                           <button type="button" className="bg-slate-800/60 border border-l-0 border-slate-600 rounded-r-lg px-4 text-sm font-medium text-slate-300 hover:bg-slate-200 transition-colors">
                             Copy
                           </button>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-400">Bearer token used for invoking workflows externally via REST API.</p>
                    </div>

                    <div className="pt-4 border-t border-slate-700/30">
                        <label className="block text-sm font-medium text-slate-300 mb-2">Rate Limiting (Requests per Hour)</label>
                        <input 
                          type="number" 
                          value={config.rateLimit}
                          onChange={(e) => setConfig({...config, rateLimit: parseInt(e.target.value)})}
                          className="w-full max-w-xs border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm"
                        />
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-700/30 flex items-center">
                    <Lock className="w-5 h-5 text-slate-400 mr-2" />
                    <h3 className="font-semibold text-slate-100">Network Security</h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">IP Whitelist</label>
                        <textarea 
                          rows={3}
                          value={config.ipWhitelist}
                          onChange={(e) => setConfig({...config, ipWhitelist: e.target.value})}
                          className="w-full border-slate-600 rounded-lg  focus:border-primary-500 focus:ring-primary-500 text-sm font-mono text-slate-400"
                          placeholder="0.0.0.0/0"
                        />
                        <p className="mt-1.5 text-xs text-slate-400">Comma-separated list of IP addresses or CIDR blocks allowed to hit the /executions auto-trigger APIs.</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
               <div className="text-sm text-emerald-600 font-medium flex items-center transition-opacity duration-300" style={{ opacity: saved ? 1 : 0 }}>
                 <CheckCircle2 className="w-4 h-4 mr-1.5" />
                 Settings successfully saved.
               </div>
               
               <button type="submit" className="flex items-center px-6 py-2.5 bg-black border border-slate-800 shadow-neon text-white font-medium rounded-lg hover:bg-slate-800 transition-colors  focus:ring-2 focus:ring-offset-2 focus:ring-slate-900">
                 <Save className="w-4 h-4 mr-2" />
                 Save Changes
               </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
