export default function ProductList({ products }) {
  return (
    <div>
      <h2>Produtos</h2>

      {products.length === 0 ? (
        <p>Nenhum produto cadastrado</p>
      ) : (
        <ul>
          {products.map((product) => (
            <li key={product.id}>
              {product.name} - R$ {product.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}