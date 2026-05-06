import { useState } from 'react'
import axios from 'axios'
import { useUserData } from '../../context/UserDataContext'

export default function Products() {
  const { products, setProducts, token, user } = useUserData()
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', category: '', image: '' })

  // Only admin and seller can manage products
  const canManage = user?.role === 'admin' || user?.role === 'seller'

  // Safely ensure products is always an array
  const productList = Array.isArray(products) ? products : []

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editProduct) {
        const res = await axios.put(`http://localhost:3000/api/products/UpdateProduct/${editProduct.id}`, form, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setProducts(productList.map(p => p.id === editProduct.id ? res.data : p))
      } else {
        const res = await axios.post('http://localhost:3000/api/products/addProduct', form, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setProducts([res.data, ...productList])
      }
      setForm({ name: '', description: '', price: '', stock: '', category: '', image: '' })
      setShowForm(false)
      setEditProduct(null)
    } catch (err) {
      alert('Failed to save product.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await axios.delete(`http://localhost:3000/api/products/deleteProduct/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setProducts(productList.filter(p => p.id !== id))
    } catch (err) {
      alert('Failed to delete product.')
    }
  }

  const handleEdit = (product) => {
    setEditProduct(product)
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      image: product.image
    })
    setShowForm(true)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Products</h2>

        {canManage && (
          <button
            onClick={() => { setShowForm(!showForm); setEditProduct(null); setForm({ name: '', description: '', price: '', stock: '', category: '', image: '' }) }}
            className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition"
          >
            {showForm ? 'Cancel' : '+ Add Product'}
          </button>
        )}
      </div>

      {canManage && showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="name" value={form.name} onChange={handleChange} placeholder="Product Name" className="border rounded-lg px-4 py-2 text-sm" required />
          <input name="category" value={form.category} onChange={handleChange} placeholder="Category" className="border rounded-lg px-4 py-2 text-sm" />
          <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Price" className="border rounded-lg px-4 py-2 text-sm" required />
          <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="Stock" className="border rounded-lg px-4 py-2 text-sm" required />
          <input name="image" value={form.image} onChange={handleChange} placeholder="Image URL (optional)" className="border rounded-lg px-4 py-2 text-sm" />
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="border rounded-lg px-4 py-2 text-sm md:col-span-2" />
          <div className="md:col-span-2">
            <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 py-2 rounded-lg text-sm">
              {editProduct ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">#</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Name</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Price</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Stock</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Category</th>
              {canManage && (
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {productList.map((product, index) => (
              <tr key={product.id} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="px-6 py-4 text-gray-400">{index + 1}</td>
                <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">{product.name}</td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-300">${product.price}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${product.stock > 0 ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                    {product.stock}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-300 capitalize">{product.category}</td>
                {canManage && (
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(product)} className="px-3 py-1.5 bg-indigo-50 text-indigo-500 hover:bg-indigo-100 rounded-lg text-xs font-medium transition">Edit</button>
                      <button onClick={() => handleDelete(product.id)} className="px-3 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-xs font-medium transition">Delete</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {productList.length === 0 && <p className="text-center text-gray-400 py-8">No products found.</p>}
      </div>
    </div>
  )
}
