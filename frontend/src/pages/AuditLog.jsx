import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Clock, CheckCircle2, XCircle, PlayCircle, XOctagon } from 'lucide-react';
import api from '../lib/api';

const AuditLog = ({ isExecutionActiveView = false }) => {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExecutions();
  }, []);

  const fetchExecutions = async () => {
    try {
      const res = await api.get('/executions');
      let data = res.data;
      if (isExecutionActiveView) {
         data = data.filter(e => e.status === 'running' || e.status === 'pending');
      }
      setExecutions(data);
    } catch (error) {
      console.error('Failed to fetch executions', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const states = {
      completed: { icon: CheckCircle2, class: 'bg-emerald-100 text-emerald-800' },
      failed: { icon: XCircle, class: 'bg-red-100 text-red-800' },
      running: { icon: PlayCircle, class: 'bg-primary-500 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] animate-pulse' },
      pending: { icon: Clock, class: 'bg-amber-100 text-amber-400' },
      cancelled: { icon: XOctagon, class: 'bg-slate-800/60 text-slate-100' },
    };
    
    const config = states[status] || states.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${config.class}`}>
        <Icon className="w-3.5 h-3.5 mr-1.5" />
        {status}
      </span>
    );
  };

  if (loading) return <div className="text-center p-12 text-slate-400">Loading {isExecutionActiveView ? 'active executions' : 'audit logs'}...</div>;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">
           {isExecutionActiveView ? 'Active Executions' : 'Execution Audit Log'}
        </h1>
        <p className="text-slate-400 mt-1">
           {isExecutionActiveView ? 'Monitor workflows currently in progress.' : 'History of all workflow executions.'}
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/40 text-slate-400 text-sm border-b border-slate-700/50">
              <th className="px-6 py-4 font-medium text-xs font-mono">Execution ID</th>
              <th className="px-6 py-4 font-medium">Workflow</th>
              <th className="px-6 py-4 font-medium">Started At</th>
              <th className="px-6 py-4 font-medium">Current Step</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {executions.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                  No executions found.
                </td>
              </tr>
            ) : (
              executions.map((exec) => (
                <tr key={exec._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-400 font-mono">
                    {exec._id.substring(exec._id.length - 8)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)] font-semibold">{exec.workflow_id?.name || 'Deleted Workflow'}</div>
                    <div className="text-xs text-slate-400 font-normal mt-0.5">v{exec.workflow_id?.version || '?'}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {new Date(exec.started_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {exec.current_step_id?.name || '-'}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(exec.status)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/executions/${exec._id}`}
                      className="inline-flex items-center space-x-1.5 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] hover:text-primary-300 transition-colors text-sm font-medium"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLog;
