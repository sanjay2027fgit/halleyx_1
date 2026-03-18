import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, Clock, RefreshCw, PlayCircle, StopCircle } from 'lucide-react';
import api from '../lib/api';

const ExecutionView = () => {
  const { id } = useParams();
  const [execution, setExecution] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // For manual steps action
  const [actionData, setActionData] = useState('{}');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchExecution();
    // Poll every 5s if running
    const interval = setInterval(() => {
      if (execution && (execution.status === 'running' || execution.status === 'pending')) {
         fetchExecution(false);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [id, execution?.status]);

  const fetchExecution = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await api.get(`/executions/${id}`);
      setExecution(res.data);
    } catch (error) {
      console.error('Failed to fetch execution', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleResume = async () => {
    setSubmitting(true);
    try {
      let parsedData;
      try {
        parsedData = JSON.parse(actionData);
      } catch (err) {
        alert('Invalid JSON in Action Data block. Please ensure all braces { } are closed properly.');
        setSubmitting(false);
        return;
      }
      
      // Sending data directly as actionData to the backend
      await api.post(`/executions/${execution._id}/resume`, { data: parsedData });
      
      setActionData('{}');
      fetchExecution();
    } catch (error) {
      alert('Failed to submit action: ' + (error.response?.data?.error || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if(window.confirm('Cancel execution?')) {
       try {
         await api.post(`/executions/${id}/cancel`);
         fetchExecution();
       } catch (err) { alert('Failed to cancel'); }
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-400">Loading execution context...</div>;
  if (!execution) return <div className="p-12 text-center text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]">Execution not found</div>;

  const isRunning = execution.status === 'running' || execution.status === 'pending';
  const isWaitingManual = isRunning && execution.logs.length > 0 && execution.logs[execution.logs.length-1].status === 'pending';

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/executions" className="text-slate-400 hover:text-slate-400 p-2 rounded-full hover:bg-slate-800/60 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)] flex items-center space-x-3">
              <span>Execution Detail</span>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full tracking-wide uppercase ${
                execution.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                execution.status === 'failed' ? 'bg-red-100 text-red-800' :
                execution.status === 'cancelled' ? 'bg-slate-800/60 text-slate-100' :
                'bg-primary-500 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] animate-pulse'
              }`}>
                {execution.status}
              </span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">ID: <span className="font-mono">{execution._id}</span></p>
          </div>
        </div>
        
        <div className="space-x-3">
           <button onClick={() => fetchExecution(false)} className="inline-flex items-center px-3 py-2 border border-slate-700/50 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800/40 transition-colors bg-slate-900 border border-slate-800 shadow-neon ">
             <RefreshCw className="w-4 h-4 mr-2" />
             Refresh
           </button>
           {isRunning && (
             <button onClick={handleCancel} className="inline-flex items-center px-3 py-2 bg-red-900/30 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)] text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors ">
               <StopCircle className="w-4 h-4 mr-2" />
               Cancel
             </button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Logs Stream */}
        <div className="col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 p-6">
            <h2 className="text-lg font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)] mb-6">Execution Timeline</h2>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {execution.logs.map((log, index) => {
                const isPending = log.status === 'pending';
                const Icon = isPending ? Clock : (log.status === 'success' ? CheckCircle2 : XCircle);
                const colorClass = isPending ? 'text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] bg-primary-500 border border-primary-500/30 shadow-[0_0_10px_rgba(0,153,255,0.3)]' : (log.status === 'success' ? 'text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)] bg-emerald-900/30 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)] bg-red-900/30 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]');
                
                return (
                 <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2  ${colorClass} z-10`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-slate-900 border border-slate-800 shadow-neon p-4 rounded-xl  border border-slate-700/50">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-slate-100 text-sm">{log.step_name || 'Workflow Initialized'}</span>
                        <span className="text-xs text-slate-400 font-mono">
                           {log.duration ? `${log.duration}ms` : ''}
                        </span>
                      </div>
                      <time className="block text-xs font-medium text-slate-400 mb-3">{new Date(log.timestamp).toLocaleTimeString()}</time>
                      
                      {log.output && (
                        <div className="mt-3">
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Output</span>
                          <pre className="text-xs bg-slate-800/40 text-slate-400 p-2 rounded border border-slate-700/30 overflow-x-auto">
                            {JSON.stringify(log.output, null, 2)}
                          </pre>
                        </div>
                      )}
                      
                      {log.error && (
                        <div className="mt-3 text-xs bg-red-900/30 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)] text-red-700 p-2 rounded border border-red-100">
                          {log.error}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {execution.status === 'completed' && (
                 <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2  bg-black border border-slate-800 shadow-neon text-white z-10">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] text-sm font-semibold text-slate-400 py-3 text-center md:text-left md:group-odd:text-right px-4">
                       Workflow Complete
                    </div>
                 </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Context & Actions */}
        <div className="col-span-1 space-y-6">
          
          {/* Action Box for pending manual tasks */}
          {isWaitingManual && (
             <div className="bg-amber-900/30 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.3)] rounded-xl  border border-amber-500/30 p-6">
                <h3 className="text-amber-400 font-bold flex items-center mb-3">
                   <Clock className="w-5 h-5 mr-2" /> Action Required
                </h3>
                <p className="text-sm text-amber-300 mb-4">
                   Step <strong>{execution.current_step_id?.name}</strong> is waiting for manual input or approval to proceed.
                </p>
                <div className="space-y-3">
                   <label className="block text-xs font-semibold text-amber-200 uppercase">Input Payload (JSON)</label>
                   <textarea
                     className="w-full text-sm font-mono p-3 bg-slate-900 border border-slate-800 shadow-neon border border-amber-500/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[120px]"
                     value={actionData}
                     onChange={e => setActionData(e.target.value)}
                   />
                   <button
                     onClick={handleResume}
                     disabled={submitting}
                     className="w-full bg-amber-900/30 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.3)]0 shadow-[0_0_15px_rgba(245,158,11,0.5)] text-slate-900 hover:bg-amber-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.8)] text-white font-medium py-2.5 rounded-lg transition-colors  disabled:opacity-50"
                   >
                     {submitting ? 'Submitting...' : 'Submit & Continue'}
                   </button>
                </div>
             </div>
          )}

          {/* Context Viewer */}
          <div className="bg-black border border-slate-800 shadow-neon rounded-xl shadow-lg border border-slate-800 overflow-hidden flex flex-col h-full max-h-[600px]">
            <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center">
               <h3 className="text-white font-semibold text-sm">Execution Context</h3>
               <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-mono">JSON</span>
            </div>
            <div className="p-4 flex-1 overflow-auto">
               <pre className="text-xs text-emerald-400 font-mono">
                 {JSON.stringify(execution.context, null, 2)}
               </pre>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default ExecutionView;
