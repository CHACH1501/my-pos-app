"use client"
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function MenuPage() {
  const [menus, setMenus] = useState<any[]>([])
  const [cart, setCart] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [deliveryMethod, setDeliveryMethod] = useState<'Eat-in' | 'Takeaway' | 'Delivery'>('Eat-in')
  const [customerName, setCustomerName] = useState('')

  useEffect(() => {
    async function fetchMenus() {
      const { data } = await supabase.from('menus').select('*').order('category')
      if (data) setMenus(data)
      setLoading(false)
    }
    fetchMenus()
  }, [])

  const addToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) return prev.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing && existing.quantity > 1) return prev.map((i) => i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i);
      return prev.filter((i) => i.id !== item.id);
    });
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return alert('กรุณาเลือกอาหารก่อนครับ');
    if (!customerName) return alert('กรุณาระบุชื่อของคุณด้วยครับ');

    const { error: orderError } = await supabase.from('orders').insert({
      items: cart,
      total_price: totalPrice,
      delivery_method: deliveryMethod,
      customer_name: customerName,
      order_status: 'Received'
    });

    if (orderError) return alert('Error: ' + orderError.message);
    alert(`สั่งสำเร็จ! ขอบคุณคุณ ${customerName} ครับ`);
    setCart([]);
    setCustomerName('');
  }

  if (loading) return <div className="p-10 text-center font-bold">กำลังโหลดเมนู...</div>

  return (
    <main className="min-h-screen bg-stone-50 pb-64 font-sans text-slate-900">
      <div className="bg-orange-600 p-10 text-white text-center shadow-lg">
        <h1 className="text-4xl font-black italic tracking-tighter">NOODLE & CAFE</h1>
        <p className="mt-1 text-orange-100 font-medium opacity-90">เมนูอร่อย ราคามิตรภาพ</p>
      </div>

      {/* Grid Layout เรียงแบบ Row ตามที่คุณต้องการ */}
      <div className="p-4 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        {menus.map((item) => {
          const cartItem = cart.find(i => i.id === item.id);
          return (
            <div key={item.id} className="flex flex-col justify-between p-6 bg-white rounded-3xl shadow-sm border border-slate-100 hover:border-orange-500 transition-all h-full group">
              <div>
                <h3 className="font-extrabold text-xl text-slate-800 group-hover:text-orange-600 transition-colors">{item.name}</h3>
                <p className="text-sm text-slate-400 font-bold mb-3 uppercase tracking-widest italic border-b border-slate-50 pb-2">
                  {item.category === 'CAFE' ? '☕ Cafe & Drink' : '🍜 Tasty Noodle'}
                </p>
                <p className="text-2xl font-black text-slate-900">{item.price} ฿</p>
              </div>

              <div className="mt-6">
                {cartItem ? (
                  <div className="flex items-center justify-between bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <button onClick={() => removeFromCart(item)} className="bg-white w-12 h-12 rounded-xl font-black text-xl shadow-sm hover:bg-orange-50 active:scale-90 transition-all">-</button>
                    <span className="font-black text-xl">{cartItem.quantity}</span>
                    <button onClick={() => addToCart(item)} className="bg-orange-600 text-white w-12 h-12 rounded-xl font-black text-xl shadow-md hover:bg-orange-500 active:scale-90 transition-all">+</button>
                  </div>
                ) : (
                  <button onClick={() => addToCart(item)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-orange-600 transition-all active:scale-95">
                    + เพิ่มรายการ
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* สรุปออเดอร์ด้านล่าง */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white p-6 shadow-[0_-20px_50px_rgba(0,0,0,0.15)] rounded-t-[40px] max-w-md mx-auto border-t border-orange-100">
          <input 
            type="text" placeholder="ระบุชื่อของคุณ" value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full p-4 mb-4 rounded-2xl border-2 border-slate-100 focus:border-orange-500 outline-none font-bold bg-slate-50 text-center text-lg"
          />
          <div className="flex gap-2 mb-4">
            {(['Eat-in', 'Takeaway', 'Delivery'] as const).map((method) => (
              <button key={method} onClick={() => setDeliveryMethod(method)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all border-2 ${deliveryMethod === method ? 'bg-orange-600 border-orange-600 text-white shadow-md' : 'bg-white border-slate-100 text-slate-400'}`}>
                {method === 'Eat-in' ? 'ทานที่ร้าน' : method === 'Takeaway' ? 'กลับบ้าน' : 'ให้ไปส่ง'}
              </button>
            ))}
          </div>
          <button onClick={handleCheckout} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xl shadow-2xl active:scale-95 transition-all uppercase tracking-widest">
            สั่งเลย • {totalPrice} ฿
          </button>
        </div>
      )}
    </main>
  )
}
