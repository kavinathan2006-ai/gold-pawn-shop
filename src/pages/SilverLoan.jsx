import { useContext } from "react";
import GoldForm from "../components/GoldForm";
import { PawnContext } from "../context/PawnContextObject";

function SilverLoan() {
  const { customers, setCustomers } = useContext(PawnContext);

  const addCustomer = (customer) => {
    setCustomers([...customers, customer]);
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