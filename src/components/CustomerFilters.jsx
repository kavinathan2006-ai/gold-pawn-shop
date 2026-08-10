import { getItemTypeOptions, getPurityOptions } from "../utils/metalOptions";

const selectStyle = {
  padding: "8px 10px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  minWidth: "160px",
};

// When "All" metal types are selected, the Purity/Item Type dropdowns show
// the combined, de-duplicated options from both Gold and Silver.
function combinedOptions(getOptionsFn) {
  return [...new Set([...getOptionsFn("Gold"), ...getOptionsFn("Silver")])];
}

function CustomerFilters({
  metalTypeFilter,
  setMetalTypeFilter,
  purityFilter,
  setPurityFilter,
  itemTypeFilter,
  setItemTypeFilter,
}) {
  const purityOptions =
    metalTypeFilter === "All"
      ? combinedOptions(getPurityOptions)
      : getPurityOptions(metalTypeFilter);

  const itemTypeOptions =
    metalTypeFilter === "All"
      ? combinedOptions(getItemTypeOptions)
      : getItemTypeOptions(metalTypeFilter);

  const handleMetalTypeChange = (e) => {
    // Changing Metal Type invalidates the previously selected Purity/Item
    // Type (e.g. "22K" doesn't exist for Silver), so reset both to "All"
    // rather than leaving a stale, now-invalid filter silently applied.
    setMetalTypeFilter(e.target.value);
    setPurityFilter("All");
    setItemTypeFilter("All");
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        alignItems: "center",
        marginTop: "10px",
      }}
    >
      <select
        value={metalTypeFilter}
        onChange={handleMetalTypeChange}
        style={selectStyle}
      >
        <option value="All">All Metal Types</option>
        <option value="Gold">Gold</option>
        <option value="Silver">Silver</option>
      </select>

      <select
        value={purityFilter}
        onChange={(e) => setPurityFilter(e.target.value)}
        style={selectStyle}
      >
        <option value="All">All Purities</option>
        {purityOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <select
        value={itemTypeFilter}
        onChange={(e) => setItemTypeFilter(e.target.value)}
        style={selectStyle}
      >
        <option value="All">All Item Types</option>
        {itemTypeOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CustomerFilters;