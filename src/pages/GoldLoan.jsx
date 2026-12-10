import { useContext } from "react";
import GoldForm from "../components/GoldForm";
import { PawnContext } from "../context/PawnContextObject";

function GoldLoan() {
  const { createLoan } = useContext(PawnContext);

  const addCustomer = (customer) => {
    return createLoan(customer);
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
