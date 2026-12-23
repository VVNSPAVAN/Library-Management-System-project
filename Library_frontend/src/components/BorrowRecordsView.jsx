import React, { useState } from 'react';
import { borrowRecordApi } from '../services/api';
import { normalizeBorrowRecord, unwrapData, formatDate } from '../utils/normalizers';

export default function BorrowRecordsView({
  records,
  loading,
  books,
  borrowers,
  activeFilter, // 'all' | 'active'
  setActiveFilter,
  onRefreshRecords,
  onOpenIssueModal,
  onReturnBook,
  actionLoadingId,
  onShowToast,
}) {
  const [filterStudentId, setFilterStudentId] = useState('');
  const [isFilteringByStudent, setIsFilteringByStudent] = useState(false);

  // Record Detail Modal: GET /api/borrow-records/{id}
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailRecord, setDetailRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Search by Student ID
  const handleFilterStudent = async (e) => {
    if (e) e.preventDefault();
    if (!filterStudentId.trim()) {
      setIsFilteringByStudent(false);
      onRefreshRecords();
      return;
    }
    try {
      setIsFilteringByStudent(true);
      const res = await borrowRecordApi.getByStudentId(filterStudentId.trim());
      const unwrapped = unwrapData(res);
      const list = (Array.isArray(unwrapped) ? unwrapped : [unwrapped]).filter(Boolean).map(normalizeBorrowRecord);
      onRefreshRecords(list);
      onShowToast(`Loaded ${list.length} record(s) for student ${filterStudentId.trim()}`, 'info');
    } catch (err) {
      console.error('Filter student records error:', err);
      onShowToast(err.response?.data?.message || 'Error fetching records for student', 'error');
    }
  };

  const handleClearStudentFilter = () => {
    setFilterStudentId('');
    setIsFilteringByStudent(false);
    onRefreshRecords();
  };

  // View Record Details: GET /api/borrow-records/{id}
  const handleViewDetails = async (id) => {
    try {
      setDetailLoading(true);
      setDetailModalOpen(true);
      const res = await borrowRecordApi.getById(id);
      const unwrapped = unwrapData(res);
      setDetailRecord(normalizeBorrowRecord(unwrapped));
    } catch (err) {
      console.error('Get record by ID error:', err);
      onShowToast(err.response?.data?.message || 'Failed to fetch record details', 'error');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="records-view">
      <div className="view-header">
        <div>
          <h2>Borrow Records & Circulation</h2>
          <p className="text-muted">Track book issuances, due dates, return dates, and circulation history</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenIssueModal}>
          <span className="icon-plus">+</span> Issue a Book
        </button>
      </div>

      {/* Filter Bar */}
      <div className="filter-card record-filter-bar">
        <div className="filter-tabs">
          <button
            className={`pill-btn ${activeFilter === 'all' && !isFilteringByStudent ? 'active' : ''}`}
            onClick={() => {
              setIsFilteringByStudent(false);
              setFilterStudentId('');
              setActiveFilter('all');
            }}
          >
            All Borrow Records (GET /api/borrow-records)
          </button>
          <button
            className={`pill-btn ${activeFilter === 'active' && !isFilteringByStudent ? 'active' : ''}`}
            onClick={() => {
              setIsFilteringByStudent(false);
              setFilterStudentId('');
              setActiveFilter('active');
            }}
          >
            Currently Issued Only (GET /api/borrow-records/active)
          </button>
        </div>

        <form className="student-filter-form" onSubmit={handleFilterStudent}>
          <input
            type="text"
            className="form-control"
            placeholder="Filter by Student ID..."
            value={filterStudentId}
            onChange={(e) => setFilterStudentId(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">
            Filter
          </button>
          {(filterStudentId || isFilteringByStudent) && (
            <button type="button" className="btn btn-outline" onClick={handleClearStudentFilter}>
              Reset
            </button>
          )}
        </form>
      </div>

      {/* Records Table */}
      <div className="section-card">
        {loading ? (
          <div className="loading-state">Loading borrow records...</div>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No borrow records found.</p>
            <button className="btn btn-primary" onClick={onOpenIssueModal}>
              Issue a Book Now
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Book Taken</th>
                  <th>Borrower</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => {
                  const isIssued = record.borrowStatus === 'issued';
                  const isOverdue = isIssued && record.dueDate && new Date(record.dueDate) < new Date();

                  return (
                    <tr key={record.id || Math.random()}>
                      <td><code>{record.id || '—'}</code></td>
                      <td className="font-semibold">{record.bookTakenDisplay || record.bookTaken || '—'}</td>
                      <td>{record.borrowerDisplay || record.borrower || '—'}</td>
                      <td>{formatDate(record.issueDate)}</td>
                      <td>
                        <span className={isOverdue ? 'badge badge-danger' : ''}>
                          {formatDate(record.dueDate)}
                          {isOverdue && ' (Overdue)'}
                        </span>
                      </td>
                      <td>{record.returnDate ? formatDate(record.returnDate) : '—'}</td>
                      <td>
                        {isIssued ? (
                          <span className={`badge ${isOverdue ? 'badge-danger' : 'badge-warning'}`}>
                            issued
                          </span>
                        ) : (
                          <span className="badge badge-success">returned</span>
                        )}
                      </td>
                      <td className="text-right table-actions">
                        {isIssued && (
                          <button
                            className="btn btn-xs btn-success"
                            disabled={actionLoadingId === record.id}
                            onClick={() => onReturnBook(record.id)}
                            title="Return Book (PATCH /api/borrow-records/{id}/return)"
                          >
                            {actionLoadingId === record.id ? 'Returning...' : 'Return'}
                          </button>
                        )}
                        <button
                          className="btn btn-xs btn-outline"
                          onClick={() => handleViewDetails(record.id)}
                          title="View Record Details (GET /api/borrow-records/{id})"
                        >
                          View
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

      {/* Record Details Modal */}
      {detailModalOpen && (
        <div className="modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Borrow Record Details</h3>
              <button className="modal-close-btn" onClick={() => setDetailModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              {detailLoading ? (
                <div>Loading record details...</div>
              ) : detailRecord ? (
                <div className="detail-list">
                  <div className="detail-row">
                    <span className="detail-label">Record ID:</span>
                    <span className="detail-val"><code>{detailRecord.id}</code></span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Book Taken:</span>
                    <span className="detail-val font-semibold">{detailRecord.bookTakenDisplay || detailRecord.bookTaken}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Borrower:</span>
                    <span className="detail-val font-semibold">{detailRecord.borrowerDisplay || detailRecord.borrower}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Issue Date:</span>
                    <span className="detail-val">{formatDate(detailRecord.issueDate)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Due Date:</span>
                    <span className="detail-val">{formatDate(detailRecord.dueDate)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Return Date:</span>
                    <span className="detail-val">{detailRecord.returnDate ? formatDate(detailRecord.returnDate) : 'Not returned yet'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className="detail-val">
                      <span className={`badge ${detailRecord.borrowStatus === 'returned' ? 'badge-success' : 'badge-warning'}`}>
                        {detailRecord.borrowStatus}
                      </span>
                    </span>
                  </div>
                </div>
              ) : (
                <p>No details found.</p>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDetailModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
