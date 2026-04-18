import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';

const Home = ({ addToCart }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await fetch('http://localhost:5005/api/menu');
        if (response.ok) {
          const data = await response.json();
          setMenuItems(data);
        }
      } catch (err) {
        console.error('Failed to fetch menu');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  return (
    <div className="container animate-fade-in">
      <section className="hero">
        <h1 className="gradient-text">Fresh, Fast, and Flavourful.</h1>
        <p>Skip the queue and order your favourite meals directly from the Grab & Go Canteen. Enjoy localized pricing and real-time order tracking.</p>
      </section>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading authentic flavors...</div>
      ) : (
        <section className="menu-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {menuItems.map((item) => (
            <div key={item.id} className="menu-card glass-card">
              <div className="menu-image-container">
                <span className={`tag ${item.isVeg ? 'veg' : 'non-veg'}`}>
                  {item.isVeg ? 'Veg' : 'Non-Veg'}
                </span>
                <img src={item.image} alt={item.name} className="menu-image" loading="lazy" />
              </div>
              <div className="menu-content">
                <h3 className="menu-title">{item.name}</h3>
                <p className="menu-desc">{item.description}</p>
                <div className="menu-footer">
                  <span className="menu-price">₹{item.price}</span>
                  <button className="btn btn-primary" onClick={() => addToCart(item)} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                    <Plus size={16} /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

export default Home;
