import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, QrCode, CreditCard, Banknote } from 'lucide-react';
import { toast } from 'react-toastify';

const Cart = ({ cartItems, updateQuantity, clearCart }) => {
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [showQR, setShowQR] = useState(false);
  const navigate = useNavigate();
  
  const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const finalAmount = (totalAmount * 1.05).toFixed(2);

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to place an order.', { theme: 'dark' });
      navigate('/login');
      return;
    }

    if (paymentMethod === 'upi' && !showQR) {
      setShowQR(true);
      return;
    }

    try {
      const response = await fetch('http://localhost:5005/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cartItems,
          total: parseFloat(finalAmount),
          payment_method: paymentMethod
        })
      });

      if (!response.ok) throw new Error('Failed to place order');

      toast.success('Order placed successfully! You can track it now.', { theme: 'dark' });
      clearCart();
      navigate('/track');
    } catch (err) {
      toast.error('Error placing order', { theme: 'dark' });
    }
  };

  return (
    <div className="container animate-fade-in">
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Your Cart</h2>

      {cartItems.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Your cart is empty</h3>
          <Link to="/" className="btn btn-primary">Browse Menu</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-card" style={{ padding: '1rem' }}>
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div className="cart-item-details">
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{item.name}</h4>
                  <p style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{item.price}</p>
                </div>
                <div className="qty-controls">
                  <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>
                    {item.quantity === 1 ? <Trash2 size={16} color="var(--secondary)" /> : <Minus size={16} />}
                  </button>
                  <span style={{ width: '20px', textAlign: 'center', fontWeight: 'bold' }}>{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>Order Summary</h3>
            <div className="flex justify-between" style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between" style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>Taxes (5%)</span>
              <span>₹{(totalAmount * 0.05).toFixed(2)}</span>
            </div>
            <div className="flex justify-between" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', fontSize: '1.25rem', fontWeight: 'bold' }}>
              <span>Total</span>
              <span style={{ color: 'var(--success)' }}>₹{finalAmount}</span>
            </div>

            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Payment Method</h4>
              <div className="flex flex-col gap-2">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', border: paymentMethod === 'upi' ? '1px solid var(--primary)' : '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'upi' ? 'rgba(255, 75, 43, 0.1)' : 'transparent' }}>
                  <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} style={{ display: 'none' }} />
                  <QrCode size={20} color={paymentMethod === 'upi' ? 'var(--primary)' : 'var(--text-muted)'} />
                  <span style={{ color: paymentMethod === 'upi' ? 'var(--text-main)' : 'var(--text-muted)' }}>UPI (QR Scan)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', border: paymentMethod === 'card' ? '1px solid var(--primary)' : '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'card' ? 'rgba(255, 75, 43, 0.1)' : 'transparent' }}>
                  <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} style={{ display: 'none' }} />
                  <CreditCard size={20} color={paymentMethod === 'card' ? 'var(--primary)' : 'var(--text-muted)'} />
                  <span style={{ color: paymentMethod === 'card' ? 'var(--text-main)' : 'var(--text-muted)' }}>Card Payment</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', border: paymentMethod === 'cash' ? '1px solid var(--primary)' : '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'cash' ? 'rgba(255, 75, 43, 0.1)' : 'transparent' }}>
                  <input type="radio" name="payment" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} style={{ display: 'none' }} />
                  <Banknote size={20} color={paymentMethod === 'cash' ? 'var(--primary)' : 'var(--text-muted)'} />
                  <span style={{ color: paymentMethod === 'cash' ? 'var(--text-main)' : 'var(--text-muted)' }}>Cash on Pickup</span>
                </label>
              </div>
            </div>

            {showQR && paymentMethod === 'upi' && (
              <div style={{ marginTop: '1.5rem', textAlign: 'center', background: 'white', padding: '1rem', borderRadius: '8px' }}>
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=gdsubway@test&pn=GDSubway&am=${finalAmount}`} alt="UPI QR" style={{ width: '150px', height: '150px', margin: '0 auto' }} />
                <p style={{ color: 'black', fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 'bold' }}>Scan to pay ₹{finalAmount}</p>
                <button className="btn btn-outline" onClick={() => setShowQR(false)} style={{ marginTop: '1rem', color: 'black', borderColor: '#ccc' }}>Cancel</button>
              </div>
            )}

            <button className="btn btn-primary" onClick={handleCheckout} style={{ width: '100%', marginTop: '1.5rem' }}>
              {showQR && paymentMethod === 'upi' ? 'I have completed the payment' : 'Proceed to Checkout'} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
