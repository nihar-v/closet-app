import React, { useState } from 'react';

export default function AddItemForm({ categories, onSaved, onCancel }) {
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [color, setColor] = useState('');
  const [saving, setSaving] = useState(false);

  async function choosePhoto() {
    const result = await window.closet.pickImage();
    if (result) setPreview(result.preview);
  }

  async function save() {
    if (!preview || !name.trim()) return;
    setSaving(true);
    const item = await window.closet.addItem({
      name: name.trim(),
      category,
      color: color.trim(),
    });
    setSaving(false);
    onSaved(item);
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>Add an item</h2>

        <button className="photo-drop" onClick={choosePhoto}>
          {preview ? <img src={preview} alt="Preview" /> : 'Click to choose a photo'}
        </button>

        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Yellow plaid blazer" />
        </label>

        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label>
          Color
          <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Yellow" />
        </label>

        <div className="modal-actions">
          <button className="secondary" onClick={onCancel}>Cancel</button>
          <button onClick={save} disabled={!preview || !name.trim() || saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}