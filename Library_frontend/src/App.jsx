import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import BooksView from './components/BooksView';
import BorrowersView from './components/BorrowersView';
import BorrowRecordsView from './components/BorrowRecordsView';
import IssueBookModal from './components/IssueBookModal';
import ApiConfigModal from './components/ApiConfigModal';
import Toast from './components/Toast';
import { bookApi, borrowerApi, borrowRecordApi, getApiBaseUrl } from './services/api';
import { normalizeBook, normalizeBorrower, normalizeBorrowRecord, unwrapData } from './utils/normalizers';
import './App.css';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [apiBaseUrl, setApiBaseUrlState] = useState(getApiBaseUrl());
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Core Data States
  const [books, setBooks] = useState([]);
  const [borrowers, setBorrowers] = useState([]);
  const [records, setRecords] = useState([]);
  const [activeRecords, setActiveRecords] = useState([]);

  // Loading States
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadingBorrowers, setLoadingBorrowers] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Records Tab Filter
  const [recordFilter, setRecordFilter] = useState('all'); // 'all' | 'active'

  // Issue Book Modal State
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issuePreselectedBook, setIssuePreselectedBook] = useState(null);
  const [issuePreselectedBorrower, setIssuePreselectedBorrower] = useState(null);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // 1. Fetch Books: GET /api/books
  const fetchBooks = useCallback(async (customList = null) => {
    if (customList) {
      setBooks(customList);
      return;
    }
    try {
      setLoadingBooks(true);
      const res = await bookApi.getAll();
      const raw = unwrapData(res);
      const list = (Array.isArray(raw) ? raw : [raw]).filter(Boolean).map(normalizeBook);
      setBooks(list);
    } catch (err) {
      console.warn('Books fetch warning:', err);
      showToast(err.response?.data?.message || 'Failed to load books from backend', 'error');
    } finally {
      setLoadingBooks(false);
    }
  }, [showToast]);

  // 2. Fetch Borrowers (Students): GET /api/borrower
  const fetchBorrowers = useCallback(async () => {
    try {
      setLoadingBorrowers(true);
      const res = await borrowerApi.getAll();
      const raw = unwrapData(res);
      const list = (Array.isArray(raw) ? raw : [raw]).filter(Boolean).map(normalizeBorrower);
      setBorrowers(list);
    } catch (err) {
      console.warn('Borrowers fetch warning:', err);
    } finally {
      setLoadingBorrowers(false);
    }
  }, []);

  // 3. Fetch Active Records: GET /api/borrow-records/active
  const fetchActiveRecords = useCallback(async () => {
    try {
      const res = await borrowRecordApi.getActive();
      const raw = unwrapData(res);
      const list = (Array.isArray(raw) ? raw : [raw]).filter(Boolean).map(normalizeBorrowRecord);
      setActiveRecords(list);
      return list;
    } catch (err) {
      console.warn('Active records fetch warning:', err);
      return [];
    }
  }, []);

  // 4. Fetch All or Active Records based on filter
  const fetchRecords = useCallback(async (customList = null) => {
    if (customList) {
      setRecords(customList);
      return;
    }
    try {
      setLoadingRecords(true);
      let res;
      if (recordFilter === 'active') {
        res = await borrowRecordApi.getActive();
      } else {
        res = await borrowRecordApi.getAll();
      }
      const raw = unwrapData(res);
      const list = (Array.isArray(raw) ? raw : [raw]).filter(Boolean).map(normalizeBorrowRecord);
      setRecords(list);
    } catch (err) {
      console.warn('Records fetch warning:', err);
    } finally {
      setLoadingRecords(false);
    }
  }, [recordFilter]);

  // Initial load
  useEffect(() => {
    fetchBooks();
    fetchBorrowers();
    fetchActiveRecords();
    fetchRecords();
  }, [fetchBooks, fetchBorrowers, fetchActiveRecords, fetchRecords]);

  // Refresh records when recordFilter changes
  useEffect(() => {
    fetchRecords();
  }, [recordFilter, fetchRecords]);

  // Return Book Action: PATCH /api/borrow-records/{id}/return
  const handleReturnBook = async (recordId) => {
    try {
      setActionLoadingId(recordId);
      await borrowRecordApi.returnBook(recordId);
      showToast('Book returned successfully!', 'success');
      // Refresh all relevant data
      fetchActiveRecords();
      fetchRecords();
      fetchBooks(); // available copies will have updated
    } catch (err) {
      console.error('Return book error:', err);
      showToast(err.response?.data?.message || 'Failed to return book', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Open Issue Modal triggers
  const handleOpenIssueModal = () => {
    setIssuePreselectedBook(null);
    setIssuePreselectedBorrower(null);
    setIsIssueModalOpen(true);
  };

  const handleOpenIssueModalWithBook = (book) => {
    setIssuePreselectedBook(book);
    setIssuePreselectedBorrower(null);
    setIsIssueModalOpen(true);
  };

  const handleOpenIssueModalWithBorrower = (borrower) => {
    setIssuePreselectedBook(null);
    setIssuePreselectedBorrower(borrower);
    setIsIssueModalOpen(true);
  };

  const handleIssueSuccess = () => {
    fetchBooks();
    fetchActiveRecords();
    fetchRecords();
  };

  const handleApiBaseUrlUpdated = (newUrl) => {
    setApiBaseUrlState(newUrl);
    showToast(`API Server Base URL updated to: ${newUrl || 'Relative (Proxy)'}`, 'info');
    fetchBooks();
    fetchBorrowers();
    fetchActiveRecords();
    fetchRecords();
  };

  return (
    <div className="app-container">
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenConfig={() => setIsConfigOpen(true)}
        apiBaseUrl={apiBaseUrl}
      />

      <main className="main-content">
        {currentTab === 'dashboard' && (
          <Dashboard
            books={books}
            borrowers={borrowers}
            activeRecords={activeRecords}
            allRecords={records}
            loading={loadingBooks || loadingBorrowers}
            onNavigate={(tab) => setCurrentTab(tab)}
            onOpenIssueModal={handleOpenIssueModal}
            onOpenAddBookModal={() => setCurrentTab('books')}
            onOpenAddBorrowerModal={() => setCurrentTab('borrowers')}
            onReturnBook={handleReturnBook}
            actionLoadingId={actionLoadingId}
          />
        )}

        {currentTab === 'books' && (
          <BooksView
            books={books}
            loading={loadingBooks}
            onRefreshBooks={fetchBooks}
            onOpenIssueModalWithBook={handleOpenIssueModalWithBook}
            onShowToast={showToast}
          />
        )}

        {currentTab === 'borrowers' && (
          <BorrowersView
            borrowers={borrowers}
            loading={loadingBorrowers}
            onRefreshBorrowers={fetchBorrowers}
            onOpenIssueModalWithBorrower={handleOpenIssueModalWithBorrower}
            onShowToast={showToast}
          />
        )}

        {currentTab === 'records' && (
          <BorrowRecordsView
            records={records}
            loading={loadingRecords}
            books={books}
            borrowers={borrowers}
            activeFilter={recordFilter}
            setActiveFilter={setRecordFilter}
            onRefreshRecords={fetchRecords}
            onOpenIssueModal={handleOpenIssueModal}
            onReturnBook={handleReturnBook}
            actionLoadingId={actionLoadingId}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Global Issue Book Modal */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        books={books}
        borrowers={borrowers}
        preselectedBook={issuePreselectedBook}
        preselectedBorrower={issuePreselectedBorrower}
        onIssuedSuccess={handleIssueSuccess}
        onShowToast={showToast}
      />

      {/* API Config Modal */}
      <ApiConfigModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onUpdated={handleApiBaseUrlUpdated}
      />

      {/* Toast Notification Container */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
