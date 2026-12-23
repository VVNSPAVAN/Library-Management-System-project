import React, { useState } from 'react';
import { borrowerApi, borrowRecordApi } from '../services/api';
import { normalizeBorrower, normalizeBorrowRecord, unwrapData, formatDate } from '../utils/normalizers';

export default function BorrowersView({
  borrowers,
  loading,
  onRefreshBorrowers,
  onOpenIssueModalWithBorrower,
  onShowToast,
}) {
  const [searchTerm, setSearchTerm] = useState('');

  // Register / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [editingBorrowerId, setEditingBorrowerId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    email: '',
  });

  // Student Detail Modal state: GET /api/borrower/{id}
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailBorrower, setDetailBorrower] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Student Borrow History Modal state: GET /api/borrow-records/student/{studentId}
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activeHistoryStudent, setActiveHistoryStudent] = useState(null);

  // Open Register Student Modal
  const handleOpenAdd = () => {
    setFormMode('add');
    setEditingBorrowerId(null);
    setFormData({
      name: '',
      phoneNumber: '',
      email: '',
    });
    setIsFormOpen(true);
  };

  // Open Edit Student Modal
  const handleOpenEdit = (borrower) => {
    setFormMode('edit');
    setEditingBorrowerId(borrower.id);
    setFormData({
      name: borrower.name || '',
      phoneNumber: borrower.phoneNumber || '',
      email: borrower.email || '',
    });
    setIsFormOpen(true);
  };

  // Save Student: POST /api/borrower or PUT /api/borrower/{id}
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formMode === 'add') {
        await borrowerApi.register(formData);
        onShowToast(`Student "${formData.name}" registered successfully`, 'success');
      } else {
        await borrowerApi.update(editingBorrowerId, formData);
        onShowToast(`Student "${formData.name}" updated successfully`, 'success');
      }
      setIsFormOpen(false);
      onRefreshBorrowers();
    } catch (err) {
      console.error('Borrower save error:', err);
      onShowToast(err.response?.data?.message || 'Failed to save student details', 'error');
    }
  };

  // View Student Details: GET /api/borrower/{id}
  const handleViewDetails = async (id) => {
    try {
      setDetailLoading(true);
      setDetailModalOpen(true);
      const res = await borrowerApi.getById(id);
      const unwrapped = unwrapData(res);
      setDetailBorrower(normalizeBorrower(unwrapped));
    } catch (err) {
      console.error('Fetch student error:', err);
      onShowToast(err.response?.data?.message || 'Failed to fetch student details', 'error');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // View Student's Borrow History: GET /api/borrow-records/student/{studentId}
  const handleViewHistory = async (borrower) => {
    try {
      setActiveHistoryStudent(borrower);
      setHistoryLoading(true);
      setHistoryModalOpen(true);
      const res = await borrowRecordApi.getByStudentId(borrower.id);
      const unwrapped = unwrapData(res);
      const list = (Array.isArray(unwrapped) ? unwrapped : [unwrapped]).filter(Boolean).map(normalizeBorrowRecord);
      setHistoryRecords(list);
    } catch (err) {
      console.error('Fetch student history error:', err);
      onShowToast(err.response?.data?.message || 'Failed to load student borrowing history', 'error');
      setHistoryRecords([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Filter borrowers by search term
  const filteredBorrowers = borrowers.filter((b) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      (b.name && b.name.toLowerCase().includes(term)) ||
      (b.email && b.email.toLowerCase().includes(term)) ||
      (b.phoneNumber && b.phoneNumber.toLowerCase().includes(term)) ||
      (b.id && String(b.id).toLowerCase().includes(term))
    );
  });

  return (
    <div className="borrowers-view">
      <div className="view-header">
        <div>
          <h2>Borrowers & Students</h2>
          <p className="text-muted">Manage registered student profiles: Name, Phone Number, Email</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <span className="icon-plus">+</span> Register Student
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="filter-card">
        <div className="search-input-wrap">
          <input
            type="text"
            className="form-control"
            placeholder="Filter students by name, email, or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button type="button" className="clear-btn" onClick={() => setSearchTerm('')}>
              &times;
            </button>
          )}
        </div>
      </div>

      {/* Students Table */}
      <div className="section-card">
        {loading ? (
          <div className="loading-state">Loading students list...</div>
        ) : filteredBorrowers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎓</div>
            <p>No registered students found.</p>
            <button className="btn btn-primary" onClick={handleOpenAdd}>
              Register First Student
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Phone Number</th>
                  <th>Email Address</th>
                  <th>Student ID</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBorrowers.map((borrower) => (
                  <tr key={borrower.id || borrower.email || Math.random()}>
                    <td className="font-semibold">{borrower.name}</td>
                    <td>{borrower.phoneNumber || '—'}</td>
                    <td>{borrower.email || '—'}</td>
                    <td><code>{borrower.id || '—'}</code></td>
                    <td className="text-right table-actions">
                      <button
                        className="btn btn-xs btn-primary"
                        onClick={() => onOpenIssueModalWithBorrower(borrower)}
                        title="Issue a book to this student"
                      >
                        Issue Book
                      </button>
                      <button
                        className="btn btn-xs btn-secondary"
                        onClick={() => handleViewHistory(borrower)}
                        title="View Borrowing History (GET /api/borrow-records/student/{id})"
                      >
                        History
                      </button>
                      <button
                        className="btn btn-xs btn-outline"
                        onClick={() => handleViewDetails(borrower.id)}
                        title="View Details (GET /api/borrower/{id})"
                      >
                        View
                      </button>
                      <button
                        className="btn btn-xs btn-outline"
                        onClick={() => handleOpenEdit(borrower)}
                        title="Edit Student Details (PUT /api/borrower/{id})"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Register / Edit Student Modal */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{formMode === 'add' ? 'Register Student' : 'Update Student Details'}</h3>
              <button className="modal-close-btn" onClick={() => setIsFormOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body form-grid">
                <div className="form-group span-2">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. John Doe"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    placeholder="e.g. +1 555-0199"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. john.doe@university.edu"
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {formMode === 'add' ? 'Register Student' : 'Update Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Details Modal */}
      {detailModalOpen && (
        <div className="modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Student Details</h3>
              <button className="modal-close-btn" onClick={() => setDetailModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              {detailLoading ? (
                <div>Loading student details...</div>
              ) : detailBorrower ? (
                <div className="detail-list">
                  <div className="detail-row">
                    <span className="detail-label">Name:</span>
                    <span className="detail-val font-semibold">{detailBorrower.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Phone Number:</span>
                    <span className="detail-val">{detailBorrower.phoneNumber}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-val">{detailBorrower.email}</span>
                  </div>
                  {detailBorrower.id && (
                    <div className="detail-row">
                      <span className="detail-label">Student ID:</span>
                      <span className="detail-val"><code>{detailBorrower.id}</code></span>
                    </div>
                  )}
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

      {/* Student Borrow History Modal */}
      {historyModalOpen && (
        <div className="modal-overlay" onClick={() => setHistoryModalOpen(false)}>
          <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Borrowing History</h3>
                <p className="text-muted text-sm">
                  Student: <strong>{activeHistoryStudent?.name}</strong> (ID: {activeHistoryStudent?.id})
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setHistoryModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              {historyLoading ? (
                <div className="loading-state">Loading student borrowing history...</div>
              ) : historyRecords.length === 0 ? (
                <div className="empty-state">
                  <p>No borrowing history found for this student.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Book Taken</th>
                        <th>Issue Date</th>
                        <th>Due Date</th>
                        <th>Return Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyRecords.map((rec) => (
                        <tr key={rec.id || Math.random()}>
                          <td className="font-semibold">{rec.bookTakenDisplay || rec.bookTaken || '—'}</td>
                          <td>{formatDate(rec.issueDate)}</td>
                          <td>{formatDate(rec.dueDate)}</td>
                          <td>{formatDate(rec.returnDate)}</td>
                          <td>
                            <span className={`badge ${rec.borrowStatus === 'returned' ? 'badge-success' : 'badge-warning'}`}>
                              {rec.borrowStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setHistoryModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
