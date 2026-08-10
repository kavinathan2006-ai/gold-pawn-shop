import { useContext } from "react";
import GoldForm from "../components/GoldForm";
import { PawnContext } from "../context/PawnContextObject";

function GoldLoan() {
  const { customers, setCustomers } = useContext(PawnContext);

  const addCustomer = (customer) => {
    setCustomers([...customers, customer]);
  };

  return (
    <div>
      <h1>Gold Loan</h1>

      <GoldForm
        loanType="Gold"
        addCustomer={addCustomer}
      />

    </div>
  );
}

export default GoldLoan;