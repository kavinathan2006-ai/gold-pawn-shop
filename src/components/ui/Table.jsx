/**
 * Premium table primitives. Compound usage:
 *
 *   <Table>
 *     <Table.Head>
 *       <Table.TH>Name</Table.TH>
 *     </Table.Head>
 *     <Table.Body>
 *       <Table.TR>
 *         <Table.TD>Value</Table.TD>
 *       </Table.TR>
 *     </Table.Body>
 *   </Table>
 *
 * Handles horizontal scroll on small screens, a sticky dark header, zebra
 * striping, and a subtle gold hover highlight on rows.
 */
function Table({ children, className = "" }) {
  return (
    <div className={`overflow-x-auto rounded-card shadow-soft ${className}`}>
      <table className="w-full text-sm border-collapse">{children}</table>
    </div>
  );
}

function THead({ children }) {
  return (
    <thead className="sticky top-0 z-10 bg-navy text-white">
      <tr>{children}</tr>
    </thead>
  );
}

function TH({ children, className = "", ...rest }) {
  return (
    <th
      className={`px-4 py-3 text-left font-semibold whitespace-nowrap ${className}`}
      {...rest}
    >
      {children}
    </th>
  );
}

function TBody({ children }) {
  return <tbody className="divide-y divide-slate-100">{children}</tbody>;
}

function TR({ children, className = "" }) {
  return (
    <tr className={`even:bg-slate-50 hover:bg-gold/10 transition-colors duration-150 ${className}`}>
      {children}
    </tr>
  );
}

function TD({ children, className = "", ...rest }) {
  return (
    <td className={`px-4 py-3 ${className}`} {...rest}>
      {children}
    </td>
  );
}

Table.Head = THead;
Table.TH = TH;
Table.Body = TBody;
Table.TR = TR;
Table.TD = TD;

export default Table;