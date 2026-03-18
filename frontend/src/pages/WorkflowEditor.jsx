import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Save, Plus, Trash2, Settings, ArrowLeft, PlayCircle, GitMerge } from 'lucide-react';
import api from '../lib/api';
import StepRuleEditor from '../components/StepRuleEditor';

const WorkflowEditor = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isExecuting = searchParams.get('execute') === 'true';
  const navigate = useNavigate();

  const [loading, setLoading] = useState(id ? true : false);
  const [workflow, setWorkflow] = useState({
    name: '',
    description: '',
    status: 'Active',
    input_schema: []
  });
  
  const [steps, setSteps] = useState([]);
  
  // Rule Editor Modal Node
  const [activeStepForRule, setActiveStepForRule] = useState(null);
  
  // Execution form state
  const [executionData, setExecutionData] = useState({});
  const [executingState, setExecutingState] = useState(false);

  useEffect(() => {
    if (id) {
      fetchWorkflowData();
    }
  }, [id]);

  const fetchWorkflowData = async () => {
    try {
      const wfRes = await api.get(`/workflows/${id}`);
      setWorkflow(wfRes.data);
      if (wfRes.data.input_schema) {
         // pre-fill execution data defaults if any
         const defs = {};
         wfRes.data.input_schema.forEach(f => {
            defs[f.name] = f.default || '';
         });
         setExecutionData(defs);
      }
      
      const stRes = await api.get(`/workflows/${id}/steps`);
      setSteps(stRes.data);
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Failed to load workflow.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWorkflow = async () => {
    try {
      if (id) {
        await api.put(`/workflows/${id}`, workflow);
        alert('Saved successfully!');
      } else {
        const res = await api.post('/workflows', workflow);
        navigate(`/workflows/${res.data._id}`);
      }
    } catch (error) {
       console.error(error);
       alert('Failed to save workflow.');
    }
  };

  const addSchemaField = () => {
    setWorkflow(prev => ({
      ...prev,
      input_schema: [...prev.input_schema, { name: '', type: 'string', required: false }]
    }));
  };

  const updateSchemaField = (index, field, value) => {
    const newSchema = [...workflow.input_schema];
    newSchema[index] = { ...newSchema[index], [field]: value };
    setWorkflow(prev => ({ ...prev, input_schema: newSchema }));
  };

  const removeSchemaField = (index) => {
    const newSchema = [...workflow.input_schema];
    newSchema.splice(index, 1);
    setWorkflow(prev => ({ ...prev, input_schema: newSchema }));
  };

  const [newStep, setNewStep] = useState({ name: '', type: 'automated', description: '' });
  
  const handleAddStep = async () => {
    if (!id) return alert('Please save the workflow metadata first!');
    if (!newStep.name) return;
    try {
      await api.post(`/workflows/${id}/steps`, {
        ...newStep,
        order: steps.length + 1
      });
      setNewStep({ name: '', type: 'automated', description: '' });
      fetchWorkflowData();
    } catch (error) {
      console.error(error);
      alert('Failed to add step.');
    }
  };

  const handleDeleteStep = async (stepId) => {
    try {
      await api.delete(`/steps/${stepId}`);
      fetchWorkflowData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleStartExecution = async (e) => {
    e.preventDefault();
    setExecutingState(true);
    try {
      const res = await api.post(`/executions/workflow/${id}`, { data: executionData, triggered_by: 'admin' });
      navigate(`/executions/${res.data._id}`);
    } catch (error) {
      console.error(error);
      alert('Failed to start execution: ' + (error.response?.data?.error || error.message));
      setExecutingState(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-400">Loading editor...</div>;

  // --- EXECUTION VIEW ---
  if (isExecuting) {
    return (
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center text-slate-400 hover:text-slate-300 mb-6 transition-colors">
           <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </button>
        <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 overflow-hidden">
          <div className="p-6 border-b border-slate-700/30 bg-gradient-to-r from-slate-50 to-white">
            <h1 className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">Execute: {workflow.name}</h1>
            <p className="text-sm text-slate-400 mt-1">{workflow.description}</p>
          </div>
          <div className="p-8">
            <form onSubmit={handleStartExecution} className="space-y-6">
              {workflow.input_schema?.length === 0 ? (
                 <div className="text-center py-8 text-slate-400 bg-slate-800/40 rounded-lg border border-dashed border-slate-700/50">
                    No input parameters required for this workflow.
                 </div>
              ) : (
                workflow.input_schema.map((field, idx) => (
                  <div key={idx}>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      {field.name} {field.required && <span className="text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]">*</span>}
                    </label>
                    {field.type === 'boolean' ? (
                       <select 
                         className="w-full border border-slate-600 rounded-lg px-4 py-2 bg-slate-900 border border-slate-800 shadow-neon"
                         required={field.required}
                         value={executionData[field.name] || 'false'}
                         onChange={(e) => setExecutionData({...executionData, [field.name]: e.target.value === 'true'})}
                       >
                         <option value="false">False</option>
                         <option value="true">True</option>
                       </select>
                    ) : (
                      <input
                        type={field.type === 'number' ? 'number' : 'text'}
                        required={field.required}
                        className="w-full border border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        value={executionData[field.name] || ''}
                        onChange={(e) => {
                           const val = field.type === 'number' ? Number(e.target.value) : e.target.value;
                           setExecutionData({...executionData, [field.name]: val});
                        }}
                      />
                    )}
                  </div>
                ))
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={executingState}
                  className="bg-primary-900/30 border border-primary-500/300 shadow-[0_0_15px_rgba(0,153,255,0.5)] text-slate-900 hover:bg-primary-400 hover:shadow-[0_0_20px_rgba(0,153,255,0.8)] text-white px-6 py-2.5 rounded-lg flex items-center font-medium  transition-colors disabled:opacity-50"
                >
                  <PlayCircle className="w-5 h-5 mr-2" />
                  {executingState ? 'Starting...' : 'Start Execution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- EDITOR VIEW ---
  return (
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 pb-12">
      {/* Left Column: Metadata & Schema */}
      <div className="flex-1 space-y-6">
        <div className="flex items-center space-x-4 mb-2">
           <button onClick={() => navigate('/workflows')} className="text-slate-400 hover:text-slate-400 p-2 rounded-full hover:bg-slate-800/60 transition-colors">
              <ArrowLeft className="w-5 h-5" />
           </button>
           <h1 className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">{id ? 'Edit Workflow' : 'Create Workflow'}</h1>
        </div>

        <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 p-6">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-lg font-bold text-slate-100 flex items-center">
               <Settings className="w-5 h-5 mr-2 text-primary-500" /> General Information
             </h2>
             <button
                onClick={handleSaveWorkflow}
                className="bg-black border border-slate-800 shadow-neon hover:bg-slate-800 text-white px-4 py-2 rounded-md flex items-center text-sm font-medium transition-colors"
             >
                <Save className="w-4 h-4 mr-2" /> Save Metadata
             </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
              <input
                type="text"
                className="w-full border border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={workflow.name}
                onChange={e => setWorkflow({...workflow, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
              <textarea
                className="w-full border border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                rows="3"
                value={workflow.description}
                onChange={e => setWorkflow({...workflow, description: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 p-6">
          <div className="flex justify-between items-center mb-6">
             <div>
                <h2 className="text-lg font-bold text-slate-100">Input Schema</h2>
                <p className="text-sm text-slate-400">Define data variables required to start the workflow.</p>
             </div>
             <button onClick={addSchemaField} className="text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] hover:text-primary-300 text-sm font-medium flex items-center p-2 rounded-lg hover:bg-primary-900/30 border border-primary-500/30 transition-colors">
               <Plus className="w-4 h-4 mr-1" /> Add Field
             </button>
          </div>

          <div className="space-y-3">
             {workflow.input_schema?.map((field, idx) => (
                <div key={idx} className="flex items-center space-x-3 bg-slate-800/40 p-3 rounded-lg border border-slate-700/30 group">
                   <input
                     type="text"
                     placeholder="Field Name"
                     className="flex-1 border border-slate-700/50 rounded px-3 py-1.5 text-sm"
                     value={field.name}
                     onChange={e => updateSchemaField(idx, 'name', e.target.value)}
                   />
                   <select
                     className="w-32 border border-slate-700/50 rounded px-3 py-1.5 text-sm bg-slate-900 border border-slate-800 shadow-neon"
                     value={field.type}
                     onChange={e => updateSchemaField(idx, 'type', e.target.value)}
                   >
                     <option value="string">String</option>
                     <option value="number">Number</option>
                     <option value="boolean">Boolean</option>
                   </select>
                   <label className="flex items-center space-x-2 text-sm text-slate-400 w-24">
                     <input
                       type="checkbox"
                       checked={field.required}
                       onChange={e => updateSchemaField(idx, 'required', e.target.checked)}
                       className="rounded text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] focus:ring-primary-500"
                     />
                     <span>Required</span>
                   </label>
                   <button onClick={() => removeSchemaField(idx)} className="text-slate-400 hover:text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)] transition-colors opacity-0 group-hover:opacity-100">
                     <Trash2 className="w-4 h-4" />
                   </button>
                </div>
             ))}
             {(!workflow.input_schema || workflow.input_schema.length === 0) && (
               <div className="text-center py-6 text-sm text-slate-400 border border-dashed border-slate-700/50 rounded-lg">
                  No input schema defined.
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Right Column: Workflow Steps */}
      <div className="flex-1 bg-slate-900 border border-slate-800 shadow-neon rounded-xl  border border-slate-700/50 p-xl flex flex-col h-[calc(100vh-8rem)] sticky top-8">
        <div className="p-6 border-b border-slate-700/30 flex-shrink-0">
           <h2 className="text-lg font-bold text-slate-100">Workflow Steps</h2>
           <p className="text-sm text-slate-400 mt-1">Order and configure your execution steps.</p>
           {!id && <p className="text-xs text-amber-600 bg-amber-900/30 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.3)] p-2 rounded mt-3">Save workflow metadata first to add steps.</p>}
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
           {steps.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                 No steps created yet.
              </div>
           ) : (
             <div className="space-y-4">
                {steps.map((step, idx) => (
                   <div key={step._id} className="relative bg-slate-900 border border-slate-800 shadow-neon border border-slate-700/50 rounded-lg  hover:shadow-md transition-shadow group">
                      <div className="absolute top-0 left-0 w-1.5 h-full rounded-l-lg bg-gradient-to-b from-primary-400 to-primary-600"></div>
                      <div className="p-4 pl-6 flex justify-between items-start">
                         <div>
                            <div className="flex items-center space-x-2">
                               <span className="w-5 h-5 rounded-full bg-slate-800/60 text-slate-400 text-xs font-bold flex items-center justify-center">
                                  {idx + 1}
                               </span>
                               <h4 className="font-bold text-white drop-shadow-[0_0_8px_rgba(0,153,255,0.6)]">{step.name}</h4>
                            </div>
                            <div className="mt-1 flex items-center space-x-2 text-xs">
                               <span className="uppercase tracking-wider font-semibold text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] bg-primary-900/30 border border-primary-500/30 px-2 py-0.5 rounded">
                                 {step.type}
                               </span>
                               <span className="text-slate-400 truncate max-w-[200px]">{step.description}</span>
                            </div>
                         </div>
                         <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setActiveStepForRule(step)}
                              className="text-xs font-medium bg-slate-800/60 text-slate-300 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors flex items-center"
                            >
                              <GitMerge className="w-3.5 h-3.5 mr-1.5" />
                              Rules
                            </button>
                            <button onClick={() => handleDeleteStep(step._id)} className="text-slate-400 hover:text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)] p-1.5 rounded">
                               <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
           )}
        </div>

        <div className="p-6 border-t border-slate-700/30 flex-shrink-0 bg-slate-800/40">
           <h3 className="text-sm font-semibold text-slate-100 mb-3">Add New Step</h3>
           <div className="space-y-3">
              <input
                type="text"
                placeholder="Step Name"
                className="w-full border border-slate-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-primary-500"
                value={newStep.name}
                onChange={e => setNewStep({...newStep, name: e.target.value})}
                disabled={!id}
              />
              <div className="flex space-x-3">
                 <select
                   className="flex-1 border border-slate-600 rounded-md px-3 py-2 text-sm bg-slate-900 border border-slate-800 shadow-neon focus:ring-1 focus:ring-primary-500"
                   value={newStep.type}
                   onChange={e => setNewStep({...newStep, type: e.target.value})}
                   disabled={!id}
                 >
                   <option value="automated">Automated (System)</option>
                   <option value="manual">Manual Task</option>
                   <option value="approval">Approval</option>
                   <option value="notification">Notification</option>
                 </select>
                 <button
                   onClick={handleAddStep}
                   disabled={!id || !newStep.name}
                   className="bg-primary-900/30 border border-primary-500/300 shadow-[0_0_15px_rgba(0,153,255,0.5)] text-slate-900 hover:bg-primary-400 hover:shadow-[0_0_20px_rgba(0,153,255,0.8)] text-white px-4 py-2 rounded-md font-medium text-sm transition-colors disabled:opacity-50 flex items-center "
                 >
                   <Plus className="w-4 h-4 mr-1" /> Add
                 </button>
              </div>
           </div>
        </div>
      </div>
      
      {/* Rules Modal */}
      {activeStepForRule && (
         <StepRuleEditor
           step={activeStepForRule}
           workflowSteps={steps}
           onClose={() => setActiveStepForRule(null)}
         />
      )}
    </div>
  );
};

export default WorkflowEditor;
