import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrder } from '../services/orderService'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    getOrder(id).then(setOrder).catch(() => {})
  }, [id])

  if (!order) {
    return <p className="text-gray-500">Loading order...</p>
  }

  return (
    <div>
      <Link to="/orders" className="text-blue-600 text-sm hover:underline mb-4 inline-block">&larr; Back to Orders</Link>
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Order #{order.id}</h1>
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <span className="text-gray-500">Customer:</span>
            <p className="font-medium">{order.customer_name}</p>
          </div>
          <div>
            <span className="text-gray-500">Date:</span>
            <p className="font-medium">{new Date(order.created_at).toLocaleString()}</p>
          </div>
          <div>
            <span className="text-gray-500">Customer ID:</span>
            <p className="font-medium">{order.customer_id}</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-gray-800 mb-3">Items</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Unit Price</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-3">{item.product_name}</td>
                  <td className="px-4 py-3">${item.unit_price.toFixed(2)}</td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3">${item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-right mt-4 text-lg font-bold">
          Total: ${order.total_amount.toFixed(2)}
        </div>
      </div>
    </div>
  )
}
