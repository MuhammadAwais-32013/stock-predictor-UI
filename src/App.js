import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8000';

function App() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    product_name: '',
    category: '',
    start_date: '',
    end_date: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch products on mount
  useEffect(() => {
    axios.get(`${API_URL}/products`)
      .then(res => setProducts(res.data.products))
      .catch(err => console.error(err));
  }, []);

  // Handle product selection (auto-fill category)
  const handleProductChange = (e) => {
    const selectedProduct = e.target.value;
    const product = products.find(p => p['Product Name'] === selectedProduct);
    
    setFormData({
      ...formData,
      product_name: selectedProduct,
      category: product ? product.Category : ''
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API_URL}/predict`, {
        product_name: formData.product_name,
        category: formData.category,
        start_date: formData.start_date,
        end_date: formData.end_date
      });

      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error making prediction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>📦 Stock Prediction System</h1>
        
        <form onSubmit={handleSubmit} className="form">
          {/* Product Selection */}
          <div className="form-group">
            <label>Product Name *</label>
            <select 
              value={formData.product_name}
              onChange={handleProductChange}
              required
            >
              <option value="">-- Select Product --</option>
              {products.map((p, i) => (
                <option key={i} value={p['Product Name']}>
                  {p['Product Name']}
                </option>
              ))}
            </select>
          </div>

          {/* Category (Auto-filled) */}
          <div className="form-group">
            <label>Category *</label>
            <input 
              type="text"
              value={formData.category}
              readOnly
              placeholder="Auto-filled"
            />
          </div>

          {/* Start Date */}
          <div className="form-group">
            <label>Start Date *</label>
            <input 
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({...formData, start_date: e.target.value})}
              required
            />
          </div>

          {/* End Date */}
          <div className="form-group">
            <label>End Date *</label>
            <input 
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData({...formData, end_date: e.target.value})}
              min={formData.start_date}
              required
            />
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={loading} className="btn-predict">
            {loading ? 'Predicting...' : '🚀 Predict Stock'}
          </button>
        </form>

        {/* Error Message */}
        {error && <div className="error">{error}</div>}

        {/* Results */}
        {result && (
          <div className="results">
            <h2>✅ Prediction Results</h2>
            
            <div className="metrics">
              <div className="metric">
                <span className="label">Product:</span>
                <span className="value">{result.product}</span>
              </div>
              <div className="metric">
                <span className="label">Duration:</span>
                <span className="value">{result.weeks} weeks</span>
              </div>
              <div className="metric">
                <span className="label">Total Stock:</span>
                <span className="value">{result.total_stock.toLocaleString()} units</span>
              </div>
            </div>

            <h3>📊 Weekly Breakdown</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Predicted Units</th>
                </tr>
              </thead>
              <tbody>
                {result.predictions.map((pred, i) => (
                  <tr key={i}>
                    <td>Week {i + 1}</td>
                    <td>{pred.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;