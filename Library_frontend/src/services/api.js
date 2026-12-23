import axios from 'axios';

const getBaseUrl = () => {
  const saved = localStorage.getItem('library_api_base_url');
  if (import.meta.env.DEV && saved === 'http://localhost:8080') {
    localStorage.removeItem('library_api_base_url');
    return '';
  }
  return saved !== null ? saved : (import.meta.env.VITE_API_BASE_URL ?? '');
};

export const apiClient = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

export const setApiBaseUrl = (newUrl) => {
  const formattedUrl = newUrl.replace(/\/+$/, '');

  localStorage.setItem('library_api_base_url', formattedUrl);
  apiClient.defaults.baseURL = formattedUrl;

  return formattedUrl;
};

export const getApiBaseUrl = () => {
  return apiClient.defaults.baseURL ?? getBaseUrl();
};

/**
 * -------------------------------------------------------------
 * BOOK APIs
 * -------------------------------------------------------------
 * POST   /api/books             Add a book
 * GET    /api/books             Get all books
 * GET    /api/books/{id}        Get book by ID
 * GET    /api/books/search?title= Search books by title
 * PUT    /api/books/{id}        Update book details
 * DELETE /api/books/{id}        Delete a book
 */
export const bookApi = {
  // Get all books
  getAll: async () => {
    const response = await apiClient.get('/api/books');
    return response.data;
  },

  // Get book by ID
  getById: async (id) => {
    const response = await apiClient.get(`/api/books/${id}`);
    return response.data;
  },

  // Search books by title
  searchByTitle: async (title) => {
    const response = await apiClient.get('/api/books/search', {
      params: { title },
    });
    return response.data;
  },

  // Add a book
  create: async (bookData) => {
    const payload = {
      title: bookData.title,
      isbn: bookData.isbn,
      publisher: bookData.publisher,
      year: Number(bookData.year ?? bookData.publishedYear),
      totalbooks: Number(bookData.totalbooks ?? bookData.totalBooks),
      availablebooks: Number(bookData.availablebooks ?? bookData.availableBooks),
      category: bookData.category,
    };
    const response = await apiClient.post('/api/books', payload);
    return response.data;
  },

  // Update book details
  update: async (id, bookData) => {
    const payload = {
      title: bookData.title,
      isbn: bookData.isbn,
      publisher: bookData.publisher,
      year: Number(bookData.year ?? bookData.publishedYear),
      totalbooks: Number(bookData.totalbooks ?? bookData.totalBooks),
      availablebooks: Number(bookData.availablebooks ?? bookData.availableBooks),
      category: bookData.category,
    };
    const response = await apiClient.put(`/api/books/${id}`, payload);
    return response.data;
  },

  // Delete a book
  delete: async (id) => {
    const response = await apiClient.delete(`/api/books/${id}`);
    return response.data;
  },
};

/**
 * -------------------------------------------------------------
 * BORROWER APIs (Students)
 * -------------------------------------------------------------
 * POST   /api/borrower          Register a student
 * GET    /api/borrower          Get all students
 * GET    /api/borrower/{id}      Get student by ID
 * PUT    /api/borrower/{id}      Update student details
 */
export const borrowerApi = {
  // Get all students
  getAll: async () => {
    const response = await apiClient.get('/api/borrower');
    return response.data;
  },

  // Get student by ID
  getById: async (id) => {
    const response = await apiClient.get(`/api/borrower/${id}`);
    return response.data;
  },

  // Register a student
  register: async (borrowerData) => {
    const payload = {
      name: borrowerData.name,
      phoneNumber: borrowerData.phoneNumber,
      email: borrowerData.email,
    };
    const response = await apiClient.post('/api/borrower', payload);
    return response.data;
  },

  // Update student details
  update: async (id, borrowerData) => {
    const payload = {
      name: borrowerData.name,
      phoneNumber: borrowerData.phoneNumber,
      email: borrowerData.email,
    };
    const response = await apiClient.put(`/api/borrower/${id}`, payload);
    return response.data;
  },
};

/**
 * -------------------------------------------------------------
 * BORROW RECORD APIs
 * -------------------------------------------------------------
 * POST   /api/borrow-records                Issue a book
 * GET    /api/borrow-records                Get all borrow records
 * GET    /api/borrow-records/{id}           Get a particular record
 * GET    /api/borrow-records/student/{id}   Get a student's borrowing history
 * GET    /api/borrow-records/active         Get currently issued books
 * PATCH  /api/borrow-records/{id}/return    Return a book
 */
export const borrowRecordApi = {
  // Issue a book
  issueBook: async (recordData) => {
    const payload = {
      bookTaken: recordData.bookTaken,
      borrower: recordData.borrower,
      issueDate: recordData.issueDate,
      dueDate: recordData.dueDate,
    };
    const response = await apiClient.post('/api/borrow-records', payload);
    return response.data;
  },

  // Get all borrow records
  getAll: async () => {
    const response = await apiClient.get('/api/borrow-records');
    return response.data;
  },

  // Get a particular record
  getById: async (id) => {
    const response = await apiClient.get(`/api/borrow-records/${id}`);
    return response.data;
  },

  // Get student's borrowing history
  getByStudentId: async (studentId) => {
    const response = await apiClient.get(`/api/borrow-records/student/${studentId}`);
    return response.data;
  },

  // Get currently issued books
  getActive: async () => {
    const response = await apiClient.get('/api/borrow-records/active');
    return response.data;
  },

  // Return a book
  returnBook: async (id) => {
    const response = await apiClient.patch(`/api/borrow-records/${id}/return`);
    return response.data;
  },
};
