import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Play, Trash2, CheckCircle, XCircle } from 'lucide-react';
import api from '../lib/api';

const WorkflowList = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const res = await api.get('/workflows');
      setWorkflows(res.data);
    } catch (error) {
      console.error('Failed to fetch workflows', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this workflow?')) {
      try {
        await api.delete(`/workflows/${id}`);
        fetchWorkflows();
      } catch (error) {
        console.error('Failed to delete', error);
      }
    }
  };

  const toggleStatus = async (workflow) => {
    if (!window.confirm(`Are you sure you want to change this workflow to ${workflow.status === 'Active' ? 'Inactive' : 'Active'}?`)) return;
    try {
      const newStatus = workflow.status === 'Active' ? 'Inactive' : 'Active';
      await api.put(`/workflows/${workflow._id}`, { status: newStatus });
      fetchWorkflows();
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  if (loading) return <div className="text-center p-12 text-slate-400">Loading workflows...</div>;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">Workflows</h1>
          <p className="text-slate-400 mt-1">Manage and automate your business processes.</p>
        </div>
        <Link
          to="/workflows/new"
          className="bg-primary-900/30 border border-primary-500/300 shadow-[0_0_15px_rgba(0,153,255,0.5)] text-slate-900 hover:bg-primary-400 hover:shadow-[0_0_20px_rgba(0,153,255,0.8)] text-white px-5 py-2.5 rounded-lg flex items-center space-x-2 font-medium transition-colors "
        >
          <Plus className="w-5 h-5" />
          <span>Create Workflow</span>
        </Link>
      </div>

      <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/40 text-slate-400 text-sm border-b border-slate-700/50">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Description</th>
              <th className="px-6 py-4 font-medium">Version</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Last Updated</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {workflows.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                  No workflows found. Create your first one!
                </td>
              </tr>
            ) : (
              workflows.map((wf) => (
                <tr key={wf._id} className="hover:bg-slate-800/40 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="font-semibold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">{wf.name}</div>
                  </td>
                  <td className="px-6 py-5 text-slate-400 max-w-xs truncate">{wf.description}</td>
                  <td className="px-6 py-5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800/60 text-slate-100">
                      v{wf.version}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <button
                      onClick={() => toggleStatus(wf)}
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        wf.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-800/60 text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {wf.status === 'Active' ? <CheckCircle className="w-3 h-3 mr-1.5" /> : <XCircle className="w-3 h-3 mr-1.5" />}
                      {wf.status}
                    </button>
                  </td>
                  <td className="px-6 py-5 text-slate-400 text-sm">
                    {new Date(wf.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-5 text-right space-x-3">
                    <button
                      title="Execute"
                      onClick={() => navigate(`/workflows/${wf._id}?execute=true`)}
                      className="text-emerald-600 hover:text-emerald-800 transition-colors p-1"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/workflows/${wf._id}`}
                      className="inline-block text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] hover:text-primary-300 transition-colors p-1"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(wf._id)}
                      className="text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)] hover:text-red-700 transition-colors p-1"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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

export default WorkflowList;
