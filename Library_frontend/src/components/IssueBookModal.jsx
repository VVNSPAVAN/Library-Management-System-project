import React, { useState, useEffect } from 'react';
import { borrowRecordApi } from '../services/api';

const getTodayString = () => new Date().toISOString().split('T')[0];
const getDefaultDueDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
};

export default function IssueBookModal({
                                         isOpen,
                                         onClose,
                                         books = [],
                                         borrowers = [],
                                         preselectedBook,
                                         preselectedBorrower,
                                         onIssuedSuccess,
                                         onShowToast,
                                       }) {
  const [bookSelectionMode, setBookSelectionMode] = useState('dropdown'); // 'dropdown' | 'manual'
  const [borrowerSelectionMode, setBorrowerSelectionMode] = useState('dropdown'); // 'dropdown' | 'manual'

  // Always keep these as strings (ids from the backend are numbers)
  const [selectedBookVal, setSelectedBookVal] = useState('');
  const [selectedBorrowerVal, setSelectedBorrowerVal] = useState('');
  const [issueDate, setIssueDate] = useState(getTodayString());
  const [dueDate, setDueDate] = useState(getDefaultDueDateString());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Every time the modal opens: reset the form, then apply any preselection
  useEffect(() => {
    if (!isOpen) return;
    setSelectedBookVal(String(preselectedBook?.id || preselectedBook?.title || ''));
    setSelectedBorrowerVal(String(preselectedBorrower?.id || preselectedBorrower?.name || ''));
    setBookSelectionMode('dropdown');
    setBorrowerSelectionMode('dropdown');
    setIssueDate(getTodayString());
    setDueDate(getDefaultDueDateString());
  }, [isOpen, preselectedBook, preselectedBorrower]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const bookVal = String(selectedBookVal ?? '').trim();
    const borrowerVal = String(selectedBorrowerVal ?? '').trim();

    if (!bookVal) {
      onShowToast('Please select or specify the book taken', 'error');
      return;
    }
    if (!borrowerVal) {
      onShowToast('Please select or specify the borrower', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      await borrowRecordApi.issueBook({
        bookTaken: bookVal,
        borrower: borrowerVal,
        issueDate,
        dueDate,
      });
      onShowToast('Book issued successfully!', 'success');
      onIssuedSuccess();
      onClose();
    } catch (err) {
      console.error('Issue book error:', err);
      onShowToast(
          err.response?.data?.message || 'Failed to issue book. Please verify book and borrower info.',
          'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Issue a Book</h3>
            <button type="button" className="modal-close-btn" onClick={onClose}>&times;</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body form-grid">
              {/* Book Taken field */}
              <div className="form-group span-2">
                <div className="label-with-action">
                  <label>Book Taken *</label>
                  <button
                      type="button"
                      className="link-toggle-btn"
                      onClick={() => setBookSelectionMode(bookSelectionMode === 'dropdown' ? 'manual' : 'dropdown')}
                  >
                    {bookSelectionMode === 'dropdown' ? 'Type manually' : 'Choose from catalog'}
                  </button>
                </div>

                {bookSelectionMode === 'dropdown' && books.length > 0 ? (
                    <select
                        className="form-control"
                        value={selectedBookVal}
                        onChange={(e) => setSelectedBookVal(e.target.value)}
                        required
                    >
                      <option value="">-- Select a Book from Catalog --</option>
                      {books.map((b) => (
                          <option key={b.id || b.isbn || b.title} value={String(b.id || b.title)}>
                            {b.title} (Available: {b.availableBooks})
                          </option>
                      ))}
                    </select>
                ) : (
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Enter Book ID or Book Title"
                        value={selectedBookVal}
                        onChange={(e) => setSelectedBookVal(e.target.value)}
                        required
                    />
                )}
              </div>

              {/* Borrower field */}
              <div className="form-group span-2">
                <div className="label-with-action">
                  <label>Borrower (Student) *</label>
                  <button
                      type="button"
                      className="link-toggle-btn"
                      onClick={() => setBorrowerSelectionMode(borrowerSelectionMode === 'dropdown' ? 'manual' : 'dropdown')}
                  >
                    {borrowerSelectionMode === 'dropdown' ? 'Type manually' : 'Choose from registered students'}
                  </button>
                </div>

                {borrowerSelectionMode === 'dropdown' && borrowers.length > 0 ? (
                    <select
                        className="form-control"
                        value={selectedBorrowerVal}
                        onChange={(e) => setSelectedBorrowerVal(e.target.value)}
                        required
                    >
                      <option value="">-- Select Registered Student --</option>
                      {borrowers.map((st) => (
                          <option key={st.id || st.email || st.name} value={String(st.id || st.name)}>
                            {st.name} {st.phoneNumber ? `(${st.phoneNumber})` : ''}
                          </option>
                      ))}
                    </select>
                ) : (
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Enter Student ID or Student Name"
                        value={selectedBorrowerVal}
                        onChange={(e) => setSelectedBorrowerVal(e.target.value)}
                        required
                    />
                )}
              </div>

              {/* Issue Date */}
              <div className="form-group">
                <label>Issue Date *</label>
                <input
                    type="date"
                    className="form-control"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    required
                />
              </div>

              {/* Due Date */}
              <div className="form-group">
                <label>Due Date *</label>
                <input
                    type="date"
                    className="form-control"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Issuing...' : 'Issue Book (POST /api/borrow-records)'}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}