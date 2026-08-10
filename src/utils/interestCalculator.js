export function calculateMonthlyInterest(balance, interestRate) {
  return (Number(balance) * Number(interestRate)) / 100;
}

export function updateMonthlyInterest(customer) {
  const today = new Date();
  const lastDate = new Date(customer.lastInterestDate);

  const months = Math.floor(
    (today - lastDate) / (1000 * 60 * 60 * 24 * 30)
  );

  if (months <= 0) return customer;

  let pendingInterest = Number(customer.pendingInterest || 0);

  for (let i = 0; i < months; i++) {
    const monthlyInterest = calculateMonthlyInterest(
      customer.principalBalance,
      customer.interestRate
    );

    pendingInterest += monthlyInterest;

    customer.ledger.push({
      date: new Date(
        lastDate.getFullYear(),
        lastDate.getMonth() + i + 1,
        lastDate.getDate()
      )
        .toISOString()
        .split("T")[0],
      type: "Interest",
      payment: 0,
      interestAdded: monthlyInterest,
      interestPaid: 0,
      principalPaid: 0,
      balance: customer.principalBalance,
    });
  }

  customer.pendingInterest = Number(pendingInterest.toFixed(2));

  customer.lastInterestDate = today
    .toISOString()
    .split("T")[0];

  return customer;
}