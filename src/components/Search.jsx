function Search({ search, setSearch }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <input
        type="text"
        placeholder="Search by Name or Mobile..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="bg-white text-navy border-slate-200"
        style={{
          width: "300px",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid",
          fontSize: "16px",
          boxSizing: "border-box",
        }}
      />
    </div>
  );
}

export default Search;
