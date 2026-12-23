import React from 'react';
import { formatDate } from '../utils/normalizers';

export default function Dashboard({
  books,
  borrowers,
  activeRecords,
  allRecords,
  loading,
  onNavigate,
  onOpenIssueModal,
  onOpenAddBookModal,
  onOpenAddBorrowerModal,
  onReturnBook,
  actionLoadingId,
}) {
  const totalBookTitles = books.length;
  const totalPhysicalCopies = books.reduce((acc, b) => acc + (b.totalBooks || 0), 0);
  const totalAvailableCopies = books.reduce((acc, b) => acc + (b.availableBooks || 0), 0);
  const totalStudents = borrowers.length;
  const activeCount = activeRecords.length;

  return (
    <div className="dashboard-view">
      <div className="dashboard-welcome">
        <div>
          <h2>Welcome, Librarian</h2>
          <p className="text-muted">Here is an overview of the library catalog, registered students, and active loans.</p>
        </div>
        <div className="quick-actions-bar">
          <button className="btn btn-primary" onClick={onOpenIssueModal}>
            <span className="icon-plus">+</span> Issue a Book
          </button>
          <button className="btn btn-outline" onClick={onOpenAddBookModal}>
            <span className="icon-plus">+</span> Add Book
          </button>
          <button className="btn btn-outline" onClick={onOpenAddBorrowerModal}>
            <span className="icon-plus">+</span> Register Student
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card" onClick={() => onNavigate('books')}>
          <div className="kpi-icon books-icon">📚</div>
          <div className="kpi-info">
            <span className="kpi-label">Book Titles</span>
            <span className="kpi-value">{loading ? '...' : totalBookTitles}</span>
            <span className="kpi-subtext">{totalPhysicalCopies} total physical copies</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('books')}>
          <div className="kpi-icon available-icon">✅</div>
          <div className="kpi-info">
            <span className="kpi-label">Available Copies</span>
            <span className="kpi-value">{loading ? '...' : totalAvailableCopies}</span>
            <span className="kpi-subtext">Ready for checkout</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('borrowers')}>
          <div className="kpi-icon students-icon">🎓</div>
          <div className="kpi-info">
            <span className="kpi-label">Registered Students</span>
            <span className="kpi-value">{loading ? '...' : totalStudents}</span>
            <span className="kpi-subtext">Borrowers registered</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('records')}>
          <div className="kpi-icon active-icon">⏳</div>
          <div className="kpi-info">
            <span className="kpi-label">Active Loans</span>
            <span className="kpi-value">{loading ? '...' : activeCount}</span>
            <span className="kpi-subtext">{allRecords.length} historical records</span>
          </div>
        </div>
      </div>

      {/* Currently Issued Books Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div>
            <h3>Currently Issued Books (Active Circulation)</h3>
            <p className="text-muted">Books currently in possession of students awaiting return</p>
          </div>
          <button className="btn btn-sm btn-outline" onClick={() => onNavigate('records')}>
            View All Records &rarr;
          </button>
        </div>

        {loading ? (
          <div className="loading-state">Loading active records...</div>
        ) : activeRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📖</div>
            <p>No books are currently issued.</p>
            <button className="btn btn-sm btn-primary" onClick={onOpenIssueModal}>
              Issue a Book Now
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Book Taken</th>
                  <th>Borrower</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {activeRecords.map((record) => {
                  const isOverdue = record.dueDate && new Date(record.dueDate) < new Date();
                  return (
                    <tr key={record.id || Math.random()}>
                      <td className="font-semibold">{record.bookTakenDisplay || record.bookTaken || '—'}</td>
                      <td>{record.borrowerDisplay || record.borrower || '—'}</td>
                      <td>{formatDate(record.issueDate)}</td>
                      <td>
                        <span className={isOverdue ? 'badge badge-danger' : ''}>
                          {formatDate(record.dueDate)}
                          {isOverdue && ' (Overdue)'}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-warning">
                          {record.borrowStatus || 'issued'}
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          className="btn btn-sm btn-success"
                          disabled={actionLoadingId === record.id}
                          onClick={() => onReturnBook(record.id)}
                          title="Mark this book as returned"
                        >
                          {actionLoadingId === record.id ? 'Returning...' : 'Mark as Returned'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
