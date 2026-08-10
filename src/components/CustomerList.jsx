import { useContext, useState } from "react";
import { PawnContext } from "../context/PawnContext";

function CustomerList() {
  const { customers, setCustomers } = useContext(PawnContext);

  const [search, setSearch] = useState("");

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.customerName
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      customer.mobile.includes(search)
  );

const deleteCustomer = (id) => {
  const customer = customers.find((c) => c.id === id);

  const confirmDelete = window.confirm(
    `Are you sure you want to delete "${customer.customerName}"?\n\nThis action cannot be undone.`
  );

  if (!confirmDelete) {
    return;
  }

  setCustomers(
    customers.filter((customer) => customer.id !== id)
  );

  alert("Customer deleted successfully.");
};
  return (
    <div
      style={{
        marginTop: "30px",
        background: "white",
        padding: "20px",
        borderRadius: "10px",
      }}
    >
      <h2>Customer List</h2>

      <input
        type="text"
        placeholder="Search by Name or Mobile..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          marginTop: "15px",
          marginBottom: "20px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          fontSize: "16px",
          boxSizing: "border-box",
        }}
      />

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <button>All</button>
        <button>Gold</button>
        <button>Silver</button>
      </div>

      {filteredCustomers.length === 0 ? (
        <p>No Customers Found</p>
      ) : (
        filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "15px",
              marginBottom: "15px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
              }}
            >
              <img
                src={customer.customerImage}
                alt="Customer"
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #ccc",
                }}
              />

              <div>
                <h3>{customer.customerName}</h3>

                <p>📞 {customer.mobile}</p>

                <p>
                  {customer.loanType} Loan • ₹
                  {customer.loanAmount}
                </p>

                <p>
                  Balance : ₹
                  {customer.principalBalance}
                </p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "8px",
              }}
            >
              <button>
                👁 View
              </button>

              <button>
                ✏ Edit
              </button>

              <button>
                💰 Payment
              </button>

              <button
  onClick={() => deleteCustomer(customer.id)}
  style={{
    background: "#dc3545",
    color: "white",
    border: "none",
    padding: "8px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  }}
>
  🗑 Delete
</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default CustomerList;