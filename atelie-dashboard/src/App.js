import React, { useState } from "react";
import ProductForm from "./pages/ProductForm";
import ProductList from "./pages/ProductList";
import MaterialList from "./pages/MaterialList";

function App() {
  const [products, setProducts] = useState([]);

  function addProduct(product) {
    setProducts([...products, product]);
  }

  return (
    <div style={{ padding: 30 }}>
      <h1>Painel de Controle Ateliê</h1>

      <ProductForm onAdd={addProduct} />
      <hr />

      <ProductList products={products} />
      <hr />

      <MaterialList />
    </div>
  );
}

export default App;