import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../services/productService'
import { getCustomers } from '../services/customerService'
import { getOrders } from '../services/orderService'

export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])

  useEffect(() => {
    getProducts().then(setProducts).catch(() => {})
    getCustomers().then(setCustomers).catch(() => {})
    getOrders().then(setOrders).catch(() => {})
  }, [])

  const lowStock = products.filter((p) => p.quantity_in_stock < 10)

  const cards = [
    { label: 'Total Products', value: products.length, color: 'bg-blue-500', link: '/products' },
    { label: 'Total Customers', value: customers.length, color: 'bg-green-500', link: '/customers' },
    { label: 'Total Orders', value: orders.length, color: 'bg-purple-500', link: '/orders' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {cards.map((c) => (
          <Link key={c.label} to={c.link} className={`${c.color} rounded-lg shadow p-6 text-white hover:opacity-90 transition`}>
            <p className="text-3xl font-bold">{c.value}</p>
            <p className="text-sm mt-1 opacity-80">{c.label}</p>
          </Link>
        ))}
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Low Stock Products ({lowStock.length})</h2>
        {lowStock.length === 0 ? (
          <p className="text-gray-500">All products have sufficient stock.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2">Qty</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2 pr-4">{p.name}</td>
                    <td className="py-2 pr-4 text-gray-500">{p.sku}</td>
                    <td className="py-2 text-red-600 font-medium">{p.quantity_in_stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
