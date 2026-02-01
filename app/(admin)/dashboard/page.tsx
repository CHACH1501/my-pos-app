"use client"
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    async function fetchOrders() {
      const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
      if (data) setOrders(data)
    }
    fetchOrders()

    const channel = supabase
      .channel('realtime-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        setOrders((prev) => [payload.new, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase.from('orders').update({ order_status: newStatus }).eq('id', orderId)
    if (error) alert(error.message)
    else {
      setOrders((prev) => prev.map(o => o.id === orderId ? { ...o, order_status: newStatus } : o))
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 font-sans">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black text-orange-500 tracking-tighter">KITCHEN COMMAND</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">ระบบจัดการออเดอร์ Real-time</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-emerald-500 text-[10px] font-black uppercase">System Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {orders.map((order) => (
          <div key={order.id} className={`p-8 rounded-[32px] border-2 transition-all ${order.order_status === 'Completed' ? 'bg-slate-900/50 border-slate-800 opacity-40' : 'bg-slate-900 border-orange-500/40 shadow-[0_20px_50px_rgba(249,115,22,0.1)]'}`}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-black text-white leading-none mb-1">{order.customer_name || 'ลูกค้าทั่วไป'}</h2>
                <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em]">{order.delivery_method}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono bg-slate-800 px-2 py-1 rounded-md">{new Date(order.created_at).toLocaleTimeString()}</span>
            </div>

            <div className="space-y-3 mb-8 border-y border-slate-800/50 py-6">
              {order.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">{item.name} <span className="text-orange-500 ml-1 font-black text-xs">x{item.quantity}</span></span>
                  <span className="text-slate-500 text-xs">{item.price * item.quantity} ฿</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-orange-500">{order.total_price} ฿</span>
              {order.order_status !== 'Completed' ? (
                <button onClick={() => updateStatus(order.id, 'Completed')} className="bg-orange-600 hover:bg-orange-500 text-white px-8 py-3 rounded-2xl text-xs font-black shadow-lg transition-all active:scale-90">เสร็จสิ้น</button>
              ) : (
                <span className="bg-slate-800 text-slate-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase">Served</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
