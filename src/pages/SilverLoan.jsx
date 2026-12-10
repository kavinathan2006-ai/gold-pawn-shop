import { useContext } from "react";
import GoldForm from "../components/GoldForm";
import { PawnContext } from "../context/PawnContextObject";

function SilverLoan() {
  const { createLoan } = useContext(PawnContext);

  const addCustomer = (customer) => {
    return createLoan(customer);
  };

  return (
    <div>
      <h1>Silver Loan</h1>

      <GoldForm
        loanType="Silver"
        addCustomer={addCustomer}
      />
    </div>
  );
}

export default SilverLoan;
