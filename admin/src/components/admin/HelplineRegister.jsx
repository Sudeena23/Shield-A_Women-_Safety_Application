import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Phone, Shield, Heart, Ambulance, Flame, X } from 'lucide-react';
import { helplineService } from '../../services/helplineService';
import { IMPORTANT_HELPLINES } from '../../utils/helplines';

const CATEGORY_ICONS = {
  'Police': Shield,
  'Women & Children': Heart,
  'Women': Heart,
  'Ambulance': Ambulance,
  'Medical': Ambulance,
  'Fire Brigade': Flame,
  'Helpline': Phone,
};

export const HelplineRegister = () => {
  const [customHelplines, setCustomHelplines] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [newCategory, setNewCategory] = useState('Police');
  const [newDescription, setNewDescription] = useState('');

  const [editingHelpline, setEditingHelpline] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNumber, setEditNumber] = useState('');
  const [editCategory, setEditCategory] = useState('Police');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    helplineService
      .getHelplines()
      .then((data) => setCustomHelplines(data))
      .catch((err) => setErrorMsg(err.message || 'Failed to load custom helplines.'));
  }, []);

  const handleAddHelpline = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newNumber.trim()) return;

    try {
      setErrorMsg('');
      const created = await helplineService.addHelpline({
        title: newTitle.trim(),
        number: newNumber.trim(),
        category: newCategory,
        description: newDescription.trim(),
        is24x7: true,
      });

      setCustomHelplines((prev) => [created, ...prev]);
      setNewTitle('');
      setNewNumber('');
      setNewDescription('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save helpline.');
    }
  };

  const handleDeleteHelpline = async (id) => {
    if (!window.confirm('Are you sure you want to remove this helpline?')) return;
    try {
      setErrorMsg('');
      await helplineService.deleteHelpline(id);
      setCustomHelplines((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete helpline.');
    }
  };

  const openEditHelpline = (num) => {
    setEditingHelpline(num);
    setEditTitle(num.title);
    setEditNumber(num.number);
    setEditCategory(num.category);
    setEditDescription(num.description || '');
  };

  const handleEditHelplineSubmit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editNumber.trim()) return;

    try {
      setErrorMsg('');
      const updated = await helplineService.updateHelpline(editingHelpline.id, {
        title: editTitle.trim(),
        number: editNumber.trim(),
        category: editCategory,
        description: editDescription.trim(),
      });
      setCustomHelplines((prev) =>
        prev.map((item) => (item.id === editingHelpline.id ? updated : item))
      );
      setEditingHelpline(null);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update helpline.');
    }
  };

  const getCategoryIcon = (category) => {
    const Icon = CATEGORY_ICONS[category] || Phone;
    return <Icon className="w-4 h-4 text-[#9e6133]" />;
  };

  const allHelplines = [...IMPORTANT_HELPLINES, ...customHelplines];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-[#eee0ce] shadow-sm space-y-4">
        <h3 className="text-lg font-black text-[#2d180c] flex items-center gap-2">
          <Plus className="w-5 h-5 text-emerald-600" /> Add Extra Emergency Helpline
        </h3>
        <p className="text-xs text-[#814a27]/80">
          Core Nepal numbers are built into the app. Add extra local helplines here to save them in the database.
        </p>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleAddHelpline} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Local Police Post"
              className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl px-3 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Phone Number *</label>
            <input
              type="text"
              required
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
              placeholder="e.g. 01-4226179"
              className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl px-3 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none cursor-pointer"
            >
              <option value="Police">Police</option>
              <option value="Women & Children">Women & Children</option>
              <option value="Ambulance">Ambulance</option>
              <option value="Fire Brigade">Fire Brigade</option>
              <option value="Helpline">General Helpline</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-[#9e6133]/25 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 inline mr-1" /> Add Helpline
            </button>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Description</label>
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Optional description..."
              className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl px-3 py-2.5 text-xs font-medium text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
            />
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allHelplines.map((num) => (
          <div
            key={num.id}
            className="bg-white rounded-3xl p-6 border border-[#eee0ce] flex items-start justify-between gap-3 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                {getCategoryIcon(num.category)}
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#f7f0e6] text-[#814a27] border border-[#eee0ce] px-2.5 py-0.5 rounded-full">
                  {num.category}
                </span>
                {num.isBuiltIn && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Built-in
                  </span>
                )}
              </div>
              <h4 className="text-sm font-black text-[#2d180c]">{num.title}</h4>
              <div className="text-xl font-mono font-black text-emerald-700">
                <a href={`tel:${num.number}`} className="hover:underline">
                  {num.number}
                </a>
              </div>
              <div className="text-[11px] text-[#814a27]/70 font-medium">
                {num.description || '24/7 Emergency Helpline'}
              </div>
            </div>

            {!num.isBuiltIn && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditHelpline(num)}
                  className="p-2 text-[#814a27] hover:text-[#2d180c] hover:bg-[#f7f0e6] rounded-xl transition-colors cursor-pointer"
                  title="Edit Helpline"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteHelpline(num.id)}
                  className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  title="Delete Helpline"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {editingHelpline && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#eee0ce] rounded-3xl p-6 sm:p-8 max-w-md w-full text-[#2d180c] space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#eee0ce] pb-3">
              <h3 className="text-base font-black flex items-center gap-2">
                <Edit className="w-4 h-4 text-[#9e6133]" /> Edit Helpline
              </h3>
              <button onClick={() => setEditingHelpline(null)} className="text-[#814a27] hover:text-[#2d180c] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditHelplineSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl p-2.5 font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={editNumber}
                  onChange={(e) => setEditNumber(e.target.value)}
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl p-2.5 font-mono font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl p-2.5 font-bold text-[#2d180c] focus:outline-none cursor-pointer"
                >
                  <option value="Police">Police</option>
                  <option value="Women & Children">Women & Children</option>
                  <option value="Ambulance">Ambulance</option>
                  <option value="Fire Brigade">Fire Brigade</option>
                  <option value="Helpline">General Helpline</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2d180c] mb-1">Description</label>
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl p-2.5 font-medium text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingHelpline(null)}
                  className="flex-1 bg-[#f7f0e6] text-[#814a27] font-extrabold py-3 rounded-2xl hover:bg-[#eee0ce] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold py-3 rounded-2xl transition-colors shadow-md shadow-[#9e6133]/25 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
