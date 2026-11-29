import React, { useEffect, useState } from 'react';
import AddItemForm from './AddItemForm';

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories'];

export default function App() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    window.closet.getItems().then(setItems);
  }, []);

  function handleSaved(item) {
    setItems((prev) => [...prev, item]);
    setAdding(false);
  }

  const visible =
    category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>my closet</h1>
        <button className="add-btn" onClick={() => setAdding(true)}>+ Add item</button>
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
            </div>
            <strong>{item.name}</strong>
            <span>{item.category}</span>
          </div>
        ))}
      </main>

      {adding && (
        <AddItemForm
          categories={CATEGORIES.slice(1)}
          onSaved={handleSaved}
          onCancel={() => setAdding(false)}
        />
      )}
    </div>
  );
}