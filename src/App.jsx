/*import React, { useEffect, useState } from 'react';
import AddItemForm from './AddItemForm';

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories'];

export default function App() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  // null = form closed, { item: null } = adding, { item } = editing that item
  const [form, setForm] = useState(null);

  useEffect(() => {
    window.closet.getItems().then(setItems);
  }, []);

  function handleSaved(saved) {
    setItems((prev) =>
      prev.some((i) => i.id === saved.id)
        ? prev.map((i) => (i.id === saved.id ? saved : i)) // edited: replace it
        : [...prev, saved] // new: add it
    );
    setForm(null);
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"? This can't be undone.`)) return;
    await window.closet.deleteItem(item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  const visible =
    category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>my closet</h1>
        <button className="add-btn" onClick={() => setForm({ item: null })}>+ Add item</button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={c === category ? 'active' : ''}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </aside>

      <main className="grid">
        {visible.length === 0 && (
          <p className="empty">Your closet is empty. Let's add some clothes.</p>
        )}
        {visible.map((item) => (
          <div className="card" key={item.id}>
            <div className="card-img">
              <img src={`closet-img://images/${item.image}`} alt={item.name} />
              <div className="card-actions">
                <button title="Edit" onClick={() => setForm({ item })}>✏️</button>
                <button title="Delete" onClick={() => handleDelete(item)}>🗑️</button>
              </div>
            </div>
            <strong>{item.name}</strong>
            <span>{item.category}</span>
          </div>
        ))}
      </main>

      {form && (
        <AddItemForm
          key={form.item?.id ?? 'new'}
          categories={CATEGORIES.slice(1)}
          item={form.item}
          onSaved={handleSaved}
          onCancel={() => setForm(null)}
        />
      )}
    </div>
  );
}*/
import React, { useEffect, useState } from 'react';
import AddItemForm from './AddItemForm';
import OutfitBuilder from './OutfitBuilder';

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories'];

export default function App() {
  const [view, setView] = useState('builder'); // 'builder' or 'closet'
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  // null = form closed, { item: null } = adding, { item } = editing that item
  const [form, setForm] = useState(null);

  // Which item each builder panel is showing (kept here so it survives switching screens)
  const [picks, setPicks] = useState({ Tops: 0, Bottoms: 0 });
  // The outfit confirmed with the play button, e.g. { Tops: item, Bottoms: item }
  // (later this is what gets drawn on the silhouette)
  const [outfit, setOutfit] = useState(null);

  useEffect(() => {
    window.closet.getItems().then(setItems);
  }, []);

  function handleSaved(saved) {
    setItems((prev) =>
      prev.some((i) => i.id === saved.id)
        ? prev.map((i) => (i.id === saved.id ? saved : i))
        : [...prev, saved]
    );
    setForm(null);
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"? This can't be undone.`)) return;
    await window.closet.deleteItem(item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  if (view === 'builder') {
    return (
      <OutfitBuilder
        items={items}
        picks={picks}
        onPicksChange={setPicks}
        onConfirm={setOutfit}
        onManage={() => setView('closet')}
      />
    );
  }

  const visible =
    category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>my closet</h1>
        <button className="back-btn" onClick={() => setView('builder')}>← Outfit builder</button>
        <button className="add-btn" onClick={() => setForm({ item: null })}>+ Add item</button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={c === category ? 'active' : ''}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </aside>

      <main className="grid">
        {visible.length === 0 && (
          <p className="empty">Your closet is empty. Let's add some clothes.</p>
        )}
        {visible.map((item) => (
          <div className="card" key={item.id}>
            <div className="card-img">
              <img src={`closet-img://images/${item.image}`} alt={item.name} />
              <div className="card-actions">
                <button title="Edit" onClick={() => setForm({ item })}>✏️</button>
                <button title="Delete" onClick={() => handleDelete(item)}>🗑️</button>
              </div>
            </div>
            <strong>{item.name}</strong>
            <span>{item.category}</span>
          </div>
        ))}
      </main>

      {form && (
        <AddItemForm
          key={form.item?.id ?? 'new'}
          categories={CATEGORIES.slice(1)}
          item={form.item}
          onSaved={handleSaved}
          onCancel={() => setForm(null)}
        />
      )}
    </div>
  );
}