import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import api from '../lib/api';

const StepRuleEditor = ({ step, workflowSteps, onClose }) => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New rule state
  const [newCondition, setNewCondition] = useState('');
  const [newNextStep, setNewNextStep] = useState('');

  useEffect(() => {
    fetchRules();
  }, [step]);

  const fetchRules = async () => {
    try {
      const res = await api.get(`/steps/${step._id}/rules`);
      setRules(res.data);
    } catch (error) {
      console.error('Failed to fetch rules', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRule = async () => {
    if (!newCondition) return;
    try {
      const ruleData = {
        condition: newCondition,
        next_step_id: newNextStep || null,
        priority: rules.length + 1
      };
      await api.post(`/steps/${step._id}/rules`, ruleData);
      setNewCondition('');
      setNewNextStep('');
      fetchRules();
    } catch (error) {
      console.error('Failed to add rule', error);
      alert('Error adding rule');
    }
  };

  const handleDeleteRule = async (id) => {
    try {
      await api.delete(`/rules/${id}`);
      fetchRules();
    } catch (error) {
      console.error('Failed to delete rule', error);
    }
  };

  const moveRule = async (index, direction) => {
    if (direction < 0 && index === 0) return;
    if (direction > 0 && index === rules.length - 1) return;

    const newRules = [...rules];
    const temp = newRules[index];
    newRules[index] = newRules[index + direction];
    newRules[index + direction] = temp;

    // Update priorities locally
    const updatedRules = newRules.map((r, i) => ({ ...r, priority: i + 1 }));
    setRules(updatedRules);

    // Save to backend
    try {
      await api.patch('/rules/reorder', {
        rules: updatedRules.map(r => ({ id: r._id, priority: r.priority }))
      });
    } catch (error) {
      console.error('Failed to reorder', error);
      fetchRules(); // Revert on failure
    }
  };

  return (
    <div className="fixed inset-0 bg-black border border-slate-800 shadow-neon/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-slate-700/30">
          <div>
            <h2 className="text-xl font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">Step Rules: {step.name}</h2>
            <p className="text-sm text-slate-400 mt-1">Define conditions to determine the next step.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-800/40/50">
          {/* Add New Rule */}
          <div className="bg-slate-900 border border-slate-800 shadow-neon p-5 rounded-lg border border-slate-700/50 ">
            <h3 className="text-sm font-semibold text-slate-100 mb-4">Add New Rule</h3>
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-6">
                <label className="block text-xs font-medium text-slate-400 mb-1">Condition Expression</label>
                <input
                  type="text"
                  placeholder="e.g. amount > 100 or 'DEFAULT'"
                  className="w-full border border-slate-700/50 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={newCondition}
                  onChange={e => setNewCondition(e.target.value)}
                />
              </div>
              <div className="col-span-12 md:col-span-4">
                <label className="block text-xs font-medium text-slate-400 mb-1">Next Step</label>
                <select
                  className="w-full border border-slate-700/50 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-900 border border-slate-800 shadow-neon"
                  value={newNextStep}
                  onChange={e => setNewNextStep(e.target.value)}
                >
                  <option value="">-- End Workflow --</option>
                  {workflowSteps.filter(s => s._id !== step._id).map(s => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-12 md:col-span-2 flex items-end">
                <button
                  onClick={handleAddRule}
                  disabled={!newCondition}
                  className="w-full bg-black border border-slate-800 shadow-neon text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Use <code className="bg-slate-800/60 px-1 py-0.5 rounded text-slate-300">DEFAULT</code> as condition to catch any unmatched cases. Variables are accessible by merging step outputs like <code className="bg-slate-800/60 px-1 py-0.5 rounded text-slate-300">stepName_variable</code>.
            </p>
          </div>

          {/* Rules List */}
          <div>
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Evaluation Order (Priority)</h3>
            {loading ? (
              <div className="text-sm text-slate-400 text-center py-4">Loading rules...</div>
            ) : rules.length === 0 ? (
              <div className="text-sm text-slate-400 text-center py-8 border border-dashed border-slate-700/50 rounded-lg bg-slate-900 border border-slate-800 shadow-neon">
                No rules defined. Workflow will end after this step.
              </div>
            ) : (
              <div className="space-y-2">
                {rules.map((rule, idx) => (
                  <div key={rule._id} className="flex items-center space-x-3 bg-slate-900 border border-slate-800 shadow-neon border border-slate-700/50 rounded-lg p-3  group">
                    <div className="flex flex-col space-y-1 text-slate-400">
                      <button onClick={() => moveRule(idx, -1)} disabled={idx === 0} className="hover:text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] disabled:opacity-30 p-1">
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button onClick={() => moveRule(idx, 1)} disabled={idx === rules.length - 1} className="hover:text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] disabled:opacity-30 p-1">
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex-1 min-w-0 grid grid-cols-2 gap-4">
                      <div className="truncate">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">Condition</span>
                        <code className="text-sm text-primary-300 bg-primary-900/30 border border-primary-500/30 px-2 py-1 rounded inline-block truncate max-w-full">
                          {rule.condition}
                        </code>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">Goes To</span>
                        <div className="text-sm font-medium text-slate-300 flex items-center">
                          {rule.next_step_id ? 
                            workflowSteps.find(s => s._id === rule.next_step_id)?.name || 'Unknown Step' 
                            : 'End Workflow'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteRule(rule._id)}
                      className="text-slate-400 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-slate-800/40"
                      title="Delete Rule"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepRuleEditor;
