export default function CostList({ costs }) {
  return (
    <div>
      <h2>Custos</h2>
      {costs.map(c => (
        <div key={c.id} style={card}>
          {c.name} - R$ {c.value}
        </div>
      ))}
    </div>
  );
}

const card = { background: "#fff", padding: 15, borderRadius: 8, marginBottom: 10 };