import { useState, useEffect, useRef } from 'react';
import { Package, Users, DollarSign, Activity, Plus, Edit, X } from 'lucide-react';
import { toast } from 'react-toastify';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const previousOrderCount = useRef(0);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', image: '', category: '', isVeg: true });

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch('http://localhost:5005/api/orders', { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
        if (previousOrderCount.current > 0 && data.length > previousOrderCount.current) {
          toast.info('New order received!', { theme: 'colored' });
        }
        previousOrderCount.current = data.length;
      }
    } catch (err) { console.error(err); }
  };

  const fetchMenu = async () => {
    try {
      const response = await fetch('http://localhost:5005/api/menu');
      if (response.ok) setMenuItems(await response.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchOrders();
    fetchMenu();
    const intervalId = setInterval(fetchOrders, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const updateOrderStatus = async (id, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5005/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        toast.success(`Order #${id} marked as ${newStatus}`);
        fetchOrders();
      } else toast.error('Failed to update status');
    } catch (err) { toast.error('Network error'); }
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const method = editingItem ? 'PUT' : 'POST';
    const url = editingItem ? `http://localhost:5005/api/menu/${editingItem.id}` : 'http://localhost:5005/api/menu';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...formData, price: parseFloat(formData.price) })
      });

      if (response.ok) {
        toast.success(editingItem ? 'Item updated!' : 'Item added!');
        setShowModal(false);
        fetchMenu();
      } else {
        toast.error('Failed to save item');
      }
    } catch (err) {
      toast.error('Network error');
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({ name: '', description: '', price: '', image: '', category: '', isVeg: true });
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setShowModal(true);
  };

  const activeOrdersCount = orders.filter(o => o.status !== 'Ready' && o.status !== 'Completed').length;
  const totalRevenue = orders.reduce((acc, curr) => acc + curr.total, 0);

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '100px' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem' }}>Admin Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" style={{ marginBottom: '3rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: 'var(--success)' }}>
            <DollarSign size={24} />
          </div>
          <div><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Revenue</p><h3 style={{ fontSize: '1.5rem' }}>₹{totalRevenue}</h3></div>
        </div>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(255, 75, 43, 0.1)', borderRadius: '12px', color: 'var(--primary)' }}>
            <Package size={24} />
          </div>
          <div><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Orders</p><h3 style={{ fontSize: '1.5rem' }}>{orders.length}</h3></div>
        </div>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px', color: '#3b82f6' }}>
            <Activity size={24} />
          </div>
          <div><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Active Orders</p><h3 style={{ fontSize: '1.5rem' }}>{activeOrdersCount}</h3></div>
        </div>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(168, 85, 247, 0.1)', borderRadius: '12px', color: '#a855f7' }}>
            <Users size={24} />
          </div>
          <div><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>System Status</p><h3 style={{ fontSize: '1.5rem', color: '#10b981' }}>Online</h3></div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
          <button onClick={() => setActiveTab('dashboard')} style={{ background: 'transparent', border: 'none', color: activeTab === 'dashboard' ? 'var(--primary)' : 'var(--text-main)', padding: '0.5rem 1rem', fontSize: '1.1rem', cursor: 'pointer', borderBottom: activeTab === 'dashboard' ? '2px solid var(--primary)' : '2px solid transparent', fontWeight: activeTab === 'dashboard' ? 'bold' : 'normal' }}>Order Management</button>
          <button onClick={() => setActiveTab('menu')} style={{ background: 'transparent', border: 'none', color: activeTab === 'menu' ? 'var(--primary)' : 'var(--text-main)', padding: '0.5rem 1rem', fontSize: '1.1rem', cursor: 'pointer', borderBottom: activeTab === 'menu' ? '2px solid var(--primary)' : '2px solid transparent', fontWeight: activeTab === 'menu' ? 'bold' : 'normal' }}>Inventory / Menu</button>
        </div>

        {activeTab === 'dashboard' && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem 0' }}>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No orders yet.</td></tr> : orders.map(order => {
                  const items = JSON.parse(order.items);
                  const itemsString = items.map(i => `${i.quantity}x ${i.name}`).join(', ');
                  return (
                    <tr key={order.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '1rem 0', fontWeight: 'bold' }}>#{order.id}</td><td>{order.customer_name}</td><td style={{ maxWidth: '250px' }}>{itemsString}</td><td style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{order.total}</td>
                      <td><span style={{ padding: '4px 12px', background: order.status === 'Ready' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(234, 179, 8, 0.2)', color: order.status === 'Ready' ? '#10b981' : '#eab308', borderRadius: '9999px', fontSize: '0.85rem' }}>{order.status}</span></td>
                      <td>
                        {order.status === 'Pending' && <button onClick={() => updateOrderStatus(order.id, 'Preparing')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Mark Preparing</button>}
                        {order.status === 'Preparing' && <button onClick={() => updateOrderStatus(order.id, 'Ready')} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Mark Ready</button>}
                        {order.status === 'Ready' && <button onClick={() => updateOrderStatus(order.id, 'Completed')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem', borderColor: 'var(--success)', color: 'var(--success)' }}>Complete</button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'menu' && (
           <div style={{ overflowX: 'auto' }}>
           <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
             <thead>
               <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                 <th style={{ padding: '1rem 0' }}>Item</th><th>Category</th><th>Price</th><th>Stock Status</th><th>Action</th>
               </tr>
             </thead>
             <tbody>
               {menuItems.map(item => (
                 <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                   <td style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem' }}><img src={item.image} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />{item.name}</td>
                   <td>{item.category}</td><td style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{item.price}</td><td><span style={{ color: '#10b981' }}>In Stock</span></td>
                   <td><button onClick={() => openEditModal(item)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem' }}><Edit size={14} style={{ marginRight: '4px' }}/> Edit</button></td>
                 </tr>
               ))}
             </tbody>
           </table>
           <button onClick={openAddModal} className="btn btn-primary" style={{ marginTop: '1.5rem' }}><Plus size={18}/> Add New Item</button>
         </div>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-card" style={{ padding: '2rem', width: '100%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={24} /></button>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
            <form onSubmit={handleSaveItem}>
              <div className="input-group">
                <label className="input-label">Name</label>
                <input type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="input-group">
                <label className="input-label">Description</label>
                <input type="text" className="input-field" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="input-label">Price (₹)</label>
                  <input type="number" className="input-field" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                </div>
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <input type="text" className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Image URL</label>
                <input type="text" className="input-field" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} required />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '1.5rem' }}>
                <input type="checkbox" checked={formData.isVeg} onChange={e => setFormData({...formData, isVeg: e.target.checked})} /> Vegetarian
              </label>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Item</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
