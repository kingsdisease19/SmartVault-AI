// SAMPLE DATA: not from a database. Replaced when we build document uploads.
const sampleDocuments = [
  { id: 1, name: "Loan Policy 2026.pdf", category: "Policy", uploadedBy: "Admin", date: "2026-12-08", size: "1.2 MB" },
  { id: 2, name: "Customer Onboarding Form.pdf", category: "Forms", uploadedBy: "Officer", date: "2026-12-07", size: "340 KB" },
  { id: 3, name: "Q3 Compliance Report.pdf", category: "Reports", uploadedBy: "Admin", date: "2026-12-05", size: "2.8 MB" },
  { id: 4, name: "Employment Contract Template.docx", category: "HR", uploadedBy: "HR Officer", date: "2026-12-02", size: "95 KB" },
];

export default function RecentDocuments() {
  return (
    <section className="card">
      <h2>
        Recent documents <span className="muted">(sample data)</span>
      </h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Uploaded by</th>
              <th>Date</th>
              <th>Size</th>
            </tr>
          </thead>
          <tbody>
            {sampleDocuments.map((doc) => (
              <tr key={doc.id}>
                <td>{doc.name}</td>
                <td><span className="tag">{doc.category}</span></td>
                <td>{doc.uploadedBy}</td>
                <td>{doc.date}</td>
                <td>{doc.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}