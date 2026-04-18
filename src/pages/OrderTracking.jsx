import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

const CountdownTimer = ({ createdAt, status }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (status === 'Ready' || status === 'Completed') {
      setTimeLeft('Pickup Now!');
      return;
    }

    const calculateTimeLeft = () => {
      // Assuming a 15 minute prep time
      const orderTime = new Date(createdAt + 'Z').getTime(); // Add Z for UTC parsing
      const targetTime = orderTime + (15 * 60 * 1000);
      const now = new Date().getTime();
      const diff = targetTime - now;

      if (diff <= 0) {
        setTimeLeft('Almost ready...');
      } else {
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${minutes}m ${seconds}s`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [createdAt, status]);

  return <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{timeLeft}</span>;
};

const OrderTracking = () => {
  const [orders, setOrders] = useState([]);
  const previousStatus = useRef({});

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await fetch('http://localhost:5005/api/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(data);

          // Check for status changes to show notification
          data.forEach(order => {
            const oldStatus = previousStatus.current[order.id];
            if (oldStatus && oldStatus !== order.status && order.status === 'Ready') {
              toast.success(`Your order #${order.id} is ready for pickup!`, { theme: 'colored' });
            }
            previousStatus.current[order.id] = order.status;
          });
        }
      } catch (err) {
        console.error('Failed to fetch orders');
      }
    };

    fetchOrders();
    const intervalId = setInterval(fetchOrders, 5000); // Poll every 5 seconds
    
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="container animate-fade-in">
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Track Your Orders</h2>
      
      {orders.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>You have no orders yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {orders.map(order => {
            const items = JSON.parse(order.items);
            const itemsString = items.map(i => `${i.quantity}x ${i.name}`).join(', ');
            return (
              <div key={order.id} className="glass-card" style={{ padding: '2rem' }}>
                <div className="flex justify-between items-center" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.25rem' }}>Order #{order.id}</h3>
                  <span style={{ 
                    padding: '6px 16px', 
                    borderRadius: '9999px', 
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    background: order.status === 'Ready' || order.status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                    color: order.status === 'Ready' || order.status === 'Completed' ? '#10b981' : '#eab308'
                  }}>
                    {order.status}
                  </span>
                </div>
                <div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
                  <p style={{ marginBottom: '0.5rem' }}><strong>Items:</strong> {itemsString}</p>
                  <p><strong>Total:</strong> ₹{order.total}</p>
                  <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}><strong>Payment:</strong> {order.payment_method.toUpperCase()}</p>
                </div>
                <div className="flex justify-between items-center">
                  <span style={{ color: 'var(--text-muted)' }}>Estimated Time:</span>
                  <CountdownTimer createdAt={order.created_at} status={order.status} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
