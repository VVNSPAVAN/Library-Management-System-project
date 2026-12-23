/**
 * Normalizes an array or single item response from various backend conventions
 */
export const unwrapData = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.books)) return res.books;
  if (Array.isArray(res.borrowers)) return res.borrowers;
  if (Array.isArray(res.students)) return res.students;
  if (Array.isArray(res.records)) return res.records;
  if (Array.isArray(res.borrowRecords)) return res.borrowRecords;
  if (typeof res === 'object' && res.data) return res.data;
  return res;
};

/**
 * Normalizes a Book object according to prerequisites:
 * title, isbn, publisher, published year, totalbooks, available books, category
 */
export const normalizeBook = (item = {}) => {
  return {
    id: item.id ?? item._id ?? item.bookId ?? '',
    title: item.title || '',
    isbn: item.isbn || '',
    publisher: item.publisher || '',
    publishedYear: item.publishedYear ?? item.published_year ?? item.year ?? '',
    totalBooks: Number(item.totalBooks ?? item.total_books ?? item.totalbooks ?? item.total ?? 0),
    availableBooks: Number(item.availableBooks ?? item.available_books ?? item.availablebooks ?? item.available ?? 0),
    category: item.category || 'General',
    raw: item,
  };
};

/**
 * Normalizes a Borrower (Student) object according to prerequisites:
 * name, phonenumber, email
 */
export const normalizeBorrower = (item = {}) => {
  return {
    id: item.id ?? item._id ?? item.borrowerId ?? '',
    name: item.name || '',
    phoneNumber: item.phoneNumber ?? item.phone_number ?? item.phone ?? item.phonenumber ?? '',
    email: item.email || '',
    raw: item,
  };
};

/**
 * Normalizes a BorrowRecord object according to prerequisites:
 * book taken, borrower, issue date, due date, return date, borrowstatus (issued, returned)
 */
export const normalizeBorrowRecord = (item = {}) => {
  const getEntityDisplay = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object') {
      return val.title || val.name || val.id || val._id || JSON.stringify(val);
    }
    return String(val);
  };

  const getEntityId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') {
      return val.id || val._id || '';
    }
    return String(val);
  };

  const rawStatus = (item.borrowStatus ?? item.borrow_status ?? item.status ?? 'issued').toLowerCase();
  const borrowStatus = rawStatus.includes('return') ? 'returned' : 'issued';

  return {
    id: item.id || item._id || '',
    bookTaken: item.bookTaken ?? item.book_taken ?? item.book ?? '',
    bookTakenDisplay: getEntityDisplay(item.bookTaken ?? item.book_taken ?? item.book),
    bookTakenId: getEntityId(item.bookTaken ?? item.book_taken ?? item.book),
    borrower: item.borrower ?? item.student ?? '',
    borrowerDisplay: getEntityDisplay(item.borrower ?? item.student),
    borrowerId: getEntityId(item.borrower ?? item.student),
    issueDate: item.issueDate ?? item.issue_date ?? '',
    dueDate: item.dueDate ?? item.due_date ?? '',
    returnDate: item.returnDate ?? item.return_date ?? '',
    borrowStatus,
    raw: item,
  };
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toISOString().split('T')[0];
  } catch {
    return dateString;
  }
};
