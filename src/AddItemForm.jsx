import React, { useState } from 'react';

export default function AddItemForm({ categories, item, onSaved, onCancel }) {
  const editing = Boolean(item);

  const [preview, setPreview] = useState(item ? `closet-img://images/${item.image}` : null);
  const [photoChanged, setPhotoChanged] = useState(false);
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState(item?.category ?? categories[0]);
  const [color, setColor] = useState(item?.color ?? '');
  const [saving, setSaving] = useState(false);

  async function choosePhoto() {
    const result = await window.closet.pickImage();
    if (result) {
      setPreview(result.preview);
      setPhotoChanged(true);
    }
  }

  async function save() {
    if (!preview || !name.trim()) return;
    setSaving(true);
    const data = { name: name.trim(), category, color: color.trim() };
    const saved = editing
      ? await window.closet.updateItem({ id: item.id, ...data, replaceImage: photoChanged })
      : await window.closet.addItem(data);
    setSaving(false);
    onSaved(saved);
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>{editing ? 'Edit item' : 'Add an item'}</h2>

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
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}