import React, { useState } from 'react';
import { bookApi } from '../services/api';
import { normalizeBook, unwrapData } from '../utils/normalizers';

export default function BooksView({
  books,
  loading,
  onRefreshBooks,
  onOpenIssueModalWithBook,
  onShowToast,
}) {
  const [searchTitle, setSearchTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isSearching, setIsSearching] = useState(false);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [editingBookId, setEditingBookId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    isbn: '',
    publisher: '',
    publishedYear: new Date().getFullYear(),
    totalBooks: 1,
    availableBooks: 1,
    category: '',
  });

  // Book Detail Modal state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailBook, setDetailBook] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Delete confirmation state
  const [deletingId, setDeletingId] = useState(null);

  // Unique categories for filtering
  const categories = ['ALL', ...new Set(books.map((b) => b.category).filter(Boolean))];

  // Handle Search Books by Title: GET /api/books/search?title=
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchTitle.trim()) {
      onRefreshBooks();
      return;
    }

    try {
      setIsSearching(true);
      const res = await bookApi.searchByTitle(searchTitle.trim());
      const rawList = unwrapData(res);
      const normalized = (Array.isArray(rawList) ? rawList : [rawList]).filter(Boolean).map(normalizeBook);
      onRefreshBooks(normalized);
      onShowToast(`Found ${normalized.length} matching book(s)`, 'info');
    } catch (err) {
      console.error('Search error:', err);
      onShowToast(err.response?.data?.message || 'Error searching books by title', 'error');
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchTitle('');
    onRefreshBooks();
  };

  // Open Add Book Modal
  const handleOpenAdd = () => {
    setFormMode('add');
    setEditingBookId(null);
    setFormData({
      title: '',
      isbn: '',
      publisher: '',
      publishedYear: new Date().getFullYear(),
      totalBooks: 1,
      availableBooks: 1,
      category: '',
    });
    setIsFormOpen(true);
  };

  // Open Edit Book Modal: pre-fills with prerequisite fields
  const handleOpenEdit = (book) => {
    setFormMode('edit');
    setEditingBookId(book.id);
    setFormData({
      title: book.title || '',
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      publishedYear: book.publishedYear || new Date().getFullYear(),
      totalBooks: book.totalBooks ?? 1,
      availableBooks: book.availableBooks ?? 1,
      category: book.category || '',
    });
    setIsFormOpen(true);
  };

  // Handle Save Book: POST /api/books or PUT /api/books/{id}
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formMode === 'add') {
        await bookApi.create(formData);
        onShowToast(`Book "${formData.title}" added successfully`, 'success');
      } else {
        await bookApi.update(editingBookId, formData);
        onShowToast(`Book "${formData.title}" updated successfully`, 'success');
      }
      setIsFormOpen(false);
      onRefreshBooks();
    } catch (err) {
      console.error('Book save error:', err);
      onShowToast(err.response?.data?.message || 'Failed to save book. Please check details.', 'error');
    }
  };

  // View Book Details: GET /api/books/{id}
  const handleViewDetails = async (id) => {
    try {
      setDetailLoading(true);
      setDetailModalOpen(true);
      const res = await bookApi.getById(id);
      const unwrapped = unwrapData(res);
      setDetailBook(normalizeBook(unwrapped));
    } catch (err) {
      console.error('Failed to load book details:', err);
      onShowToast(err.response?.data?.message || 'Failed to fetch book details', 'error');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // Delete Book: DELETE /api/books/{id}
  const handleDeleteBook = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete book "${title}"?`)) {
      return;
    }
    try {
      setDeletingId(id);
      await bookApi.delete(id);
      onShowToast(`Book "${title}" deleted successfully`, 'success');
      onRefreshBooks();
    } catch (err) {
      console.error('Delete book error:', err);
      onShowToast(err.response?.data?.message || 'Failed to delete book', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // Filtered books
  const filteredBooks = books.filter((b) => {
    if (selectedCategory !== 'ALL' && b.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  return (
    <div className="books-view">
      <div className="view-header">
        <div>
          <h2>Book Catalog</h2>
          <p className="text-muted">Manage books: Title, ISBN, Publisher, Published Year, Stock, Category</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <span className="icon-plus">+</span> Add New Book
        </button>
      </div>

      {/* Search and Category Filter Bar */}
      <div className="filter-card">
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-input-wrap">
            <input
              type="text"
              className="form-control"
              placeholder="Search books by title (GET /api/books/search?title=)..."
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
            />
            {searchTitle && (
              <button type="button" className="clear-btn" onClick={handleClearSearch}>
                &times;
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-primary" disabled={isSearching}>
            {isSearching ? 'Searching...' : 'Search'}
          </button>
          {searchTitle && (
            <button type="button" className="btn btn-secondary" onClick={handleClearSearch}>
              Reset
            </button>
          )}
        </form>

        <div className="category-pills">
          <span className="pills-label">Category:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Books Table */}
      <div className="section-card">
        {loading ? (
          <div className="loading-state">Loading books catalog...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <p>No books found.</p>
            <button className="btn btn-primary" onClick={handleOpenAdd}>
              Add Your First Book
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>ISBN</th>
                  <th>Category</th>
                  <th>Publisher</th>
                  <th>Year</th>
                  <th>Total</th>
                  <th>Available</th>
                  <th>Stock Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => {
                  const isAvailable = book.availableBooks > 0;
                  return (
                    <tr key={book.id || book.isbn || Math.random()}>
                      <td className="font-semibold">{book.title}</td>
                      <td><code>{book.isbn || '—'}</code></td>
                      <td><span className="badge badge-info">{book.category}</span></td>
                      <td>{book.publisher || '—'}</td>
                      <td>{book.publishedYear || '—'}</td>
                      <td>{book.totalBooks}</td>
                      <td className="font-semibold">{book.availableBooks}</td>
                      <td>
                        {isAvailable ? (
                          <span className="badge badge-success">
                            {book.availableBooks} Available
                          </span>
                        ) : (
                          <span className="badge badge-danger">Out of Stock</span>
                        )}
                      </td>
                      <td className="text-right table-actions">
                        {isAvailable && (
                          <button
                            className="btn btn-xs btn-primary"
                            onClick={() => onOpenIssueModalWithBook(book)}
                            title="Issue this book to a student"
                          >
                            Issue
                          </button>
                        )}
                        <button
                          className="btn btn-xs btn-outline"
                          onClick={() => handleViewDetails(book.id)}
                          title="View Details (GET /api/books/{id})"
                        >
                          View
                        </button>
                        <button
                          className="btn btn-xs btn-outline"
                          onClick={() => handleOpenEdit(book)}
                          title="Edit Book (PUT /api/books/{id})"
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-xs btn-danger-outline"
                          disabled={deletingId === book.id}
                          onClick={() => handleDeleteBook(book.id, book.title)}
                          title="Delete Book (DELETE /api/books/{id})"
                        >
                          {deletingId === book.id ? '...' : 'Delete'}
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

      {/* Add / Edit Book Modal */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{formMode === 'add' ? 'Add New Book' : 'Update Book Details'}</h3>
              <button className="modal-close-btn" onClick={() => setIsFormOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body form-grid">
                <div className="form-group span-2">
                  <label>Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Clean Code"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>ISBN *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.isbn}
                    onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                    placeholder="e.g. 978-0132350884"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g. Computer Science, Fiction, Science"
                    required
                  />
                </div>

                <div className="form-group span-2">
                  <label>Publisher *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.publisher}
                    onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                    placeholder="e.g. Prentice Hall"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Published Year *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.publishedYear}
                    onChange={(e) => setFormData({ ...formData, publishedYear: e.target.value })}
                    placeholder="e.g. 2008"
                    min="1000"
                    max="2099"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Total Books *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.totalBooks}
                    onChange={(e) => {
                      const total = Number(e.target.value);
                      setFormData({
                        ...formData,
                        totalBooks: total,
                        // If adding new book, default availableBooks to totalBooks
                        availableBooks: formMode === 'add' ? total : formData.availableBooks,
                      });
                    }}
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Available Books *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.availableBooks}
                    onChange={(e) => setFormData({ ...formData, availableBooks: Number(e.target.value) })}
                    min="0"
                    max={formData.totalBooks}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {formMode === 'add' ? 'Add Book' : 'Update Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Details Modal */}
      {detailModalOpen && (
        <div className="modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book Details</h3>
              <button className="modal-close-btn" onClick={() => setDetailModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              {detailLoading ? (
                <div>Loading book details...</div>
              ) : detailBook ? (
                <div className="detail-list">
                  <div className="detail-row">
                    <span className="detail-label">Title:</span>
                    <span className="detail-val font-semibold">{detailBook.title}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">ISBN:</span>
                    <span className="detail-val"><code>{detailBook.isbn}</code></span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Category:</span>
                    <span className="detail-val"><span className="badge badge-info">{detailBook.category}</span></span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Publisher:</span>
                    <span className="detail-val">{detailBook.publisher}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Published Year:</span>
                    <span className="detail-val">{detailBook.publishedYear}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Total Stock:</span>
                    <span className="detail-val">{detailBook.totalBooks} copies</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Available for Borrowing:</span>
                    <span className="detail-val font-semibold">
                      {detailBook.availableBooks} copies
                    </span>
                  </div>
                  {detailBook.id && (
                    <div className="detail-row">
                      <span className="detail-label">Book ID:</span>
                      <span className="detail-val"><code>{detailBook.id}</code></span>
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
    </div>
  );
}
