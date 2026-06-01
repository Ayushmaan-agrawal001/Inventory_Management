import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getOrders, createOrder, deleteOrder } from '../services/orderService'
import { getCustomers } from '../services/customerService'
import { getProducts } from '../services/productService'
import Modal from '../components/Modal'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [lines, setLines] = useState([{ product_id: '', quantity: '' }])
  const [errors, setErrors] = useState({})

  useEffect(() => {
    getOrders().then(setOrders).catch(() => {})
    getCustomers().then(setCustomers).catch(() => {})
    getProducts().then(setProducts).catch(() => {})
  }, [])

  const fetchOrders = () => getOrders().then(setOrders).catch(() => {})

  const addLine = () => setLines([...lines, { product_id: '', quantity: '' }])

  const removeLine = (i) => {
    if (lines.length > 1) setLines(lines.filter((_, idx) => idx !== i))
  }

  const updateLine = (i, field, value) => {
    const updated = [...lines]
    updated[i][field] = value
    setLines(updated)
  }

  const validate = () => {
    const e = {}
    if (!customerId) e.customer = 'Select a customer'
    const lineErrors = lines.map((l) => {
      const le = {}
      if (!l.product_id) le.product_id = 'Required'
      if (!l.quantity || parseInt(l.quantity) <= 0) le.quantity = 'Must be > 0'
      return le
    })
    if (lineErrors.some((le) => Object.keys(le).length > 0)) e.lines = lineErrors
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: lines.map((l) => ({
          product_id: parseInt(l.product_id),
          quantity: parseInt(l.quantity),
        })),
      })
      toast.success('Order created')
      setModalOpen(false)
      setCustomerId('')
      setLines([{ product_id: '', quantity: '' }])
      fetchOrders()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Cancel this order?')) return
    try {
      await deleteOrder(id)
      toast.success('Order cancelled')
      fetchOrders()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
        <button onClick={() => { setModalOpen(true); setErrors({}) }} className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 text-sm font-medium">
          + New Order
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t">
                <td className="px-4 py-3 font-medium">#{o.id}</td>
                <td className="px-4 py-3">{o.customer_name}</td>
                <td className="px-4 py-3">${o.total_amount.toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(o.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 flex gap-2">
                  <Link to={`/orders/${o.id}`} className="text-blue-600 hover:text-blue-800 text-sm">View</Link>
                  <button onClick={() => handleDelete(o.id)} className="text-red-600 hover:text-red-800 text-sm">Cancel</button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setErrors({}) }} title="Create Order">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
            <select className={`w-full border rounded-md px-3 py-2 text-sm ${errors.customer ? 'border-red-500' : 'border-gray-300'}`} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
              ))}
            </select>
            {errors.customer && <p className="text-red-500 text-xs mt-1">{errors.customer}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Order Items</label>
            {lines.map((line, i) => (
              <div key={i} className="flex gap-2 mb-2 items-start">
                <div className="flex-1">
                  <select className={`w-full border rounded-md px-3 py-2 text-sm ${errors.lines?.[i]?.product_id ? 'border-red-500' : 'border-gray-300'}`} value={line.product_id} onChange={(e) => updateLine(i, 'product_id', e.target.value)}>
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} (${p.price.toFixed(2)})</option>
                    ))}
                  </select>
                </div>
                <div className="w-24">
                  <input type="number" min="1" placeholder="Qty" className={`w-full border rounded-md px-3 py-2 text-sm ${errors.lines?.[i]?.quantity ? 'border-red-500' : 'border-gray-300'}`} value={line.quantity} onChange={(e) => updateLine(i, 'quantity', e.target.value)} />
                </div>
                <button type="button" onClick={() => removeLine(i)} className="text-red-500 hover:text-red-700 pt-2">&times;</button>
              </div>
            ))}
            <button type="button" onClick={addLine} className="text-blue-600 text-sm hover:underline">+ Add item</button>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => { setModalOpen(false); setErrors({}) }} className="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700">Create Order</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
