import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  BookMarked,
  Library,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  useAddBookMutation,
  useDeleteBookMutation,
  useGetBooksQuery,
  useUpdateBookMutation,
} from "./features/books/booksApi";
import type { Book, BookFilters, BookInput, ReadingStatus } from "./types/book";
import BookCard from "./components/BookCard";
import BookForm from "./components/BookForm";
import BookDetails from "./components/BookDetails";

const App = () => {
  const [search, setSearch] = useState(
    () => localStorage.getItem("bookSearch") || "",
  );

  const [genre, setGenre] = useState(
    () => localStorage.getItem("bookGenre") || "all",
  );

  const [status, setStatus] = useState<"all" | ReadingStatus>(
    () =>
      (localStorage.getItem("bookStatus") as "all" | ReadingStatus) || "all",
  );
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | undefined>();
  const [selectedBook, setSelectedBook] = useState<Book | undefined>();
  const [notice, setNotice] = useState("");

  const filters: BookFilters = { search, genre, status };
  const {
    data: books = [],
    isLoading,
    isError,
    error,
  } = useGetBooksQuery(filters);
  const [addBook, addState] = useAddBookMutation();
  const [updateBook, updateState] = useUpdateBookMutation();
  const [deleteBook] = useDeleteBookMutation();

  const { data: allBooks = [] } = useGetBooksQuery({
    search: "",
    genre: "all",
    status: "all",
  });
  const genres = useMemo(
    () =>
      [...new Set(allBooks.map((book) => book.genre).filter(Boolean))].sort(),
    [allBooks],
  );
  const readCount = allBooks.filter((book) => book.status === "read").length;
  const unreadCount = allBooks.length - readCount;

  const openAddForm = () => {
    setEditingBook(undefined);
    setShowForm(true);
  };

  const openEditForm = (book: Book) => {
    setSelectedBook(undefined);
    setEditingBook(book);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingBook(undefined);
  };

  const handleSaveBook = async (data: BookInput) => {
    if (editingBook) {
      await updateBook({ id: editingBook._id, data }).unwrap();
      setNotice("Book details updated.");
    } else {
      await addBook(data).unwrap();
      setNotice("Book added to your collection.");
    }
    closeForm();
    setSelectedBook(undefined);
    window.setTimeout(() => setNotice(""), 3000);
  };

  const handleDeleteBook = async (book: Book) => {
    const confirmed = window.confirm(
      `Delete "${book.title}" from your collection?`,
    );
    if (!confirmed) return;
    try {
      await deleteBook(book._id).unwrap();
      setSelectedBook(undefined);
      setNotice("Book deleted.");
      window.setTimeout(() => setNotice(""), 3000);
    } catch {
      setNotice("Unable to delete this book. Please try again.");
    }
  };

  const handleToggleStatus = async (book: Book) => {
    try {
      await updateBook({
        id: book._id,
        data: { status: book.status === "read" ? "unread" : "read" },
      }).unwrap();
      setSelectedBook(undefined);
    } catch {
      setNotice("Could not update reading status.");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setGenre("all");
    setStatus("all");
  };

  const hasFilters = Boolean(search || genre !== "all" || status !== "all");

  useEffect(() => {
    localStorage.setItem("bookSearch", search);
  }, [search]);

  useEffect(() => {
    localStorage.setItem("bookGenre", genre);
  }, [genre]);

  useEffect(() => {
    localStorage.setItem("bookStatus", status);
  }, [status]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Bookstack home">
          <span className="brand-mark">
            <BookOpen size={21} />
          </span>
          <span>
            bookstack<span className="brand-period">.</span>
          </span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <button className="nav-item active" type="button">
          <Library size={18} /> My collection
        </button>
        <div className="sidebar-bottom">
          <div className="profile-avatar">A</div>
          <div>
            <strong>Personal library</strong>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Library <span>/</span> <strong>My collection</strong>
          </div>
          <div className="topbar-right">
            <span className="online-dot" /> Your personal library
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">YOUR READING SPACE</p>
              <h1>My collection</h1>
              <p className="page-subtitle">
                Keep track of the books you love and the ones you're yet to
                discover.
              </p>
            </div>
            <button
              className="button button-primary add-button"
              type="button"
              onClick={openAddForm}
            >
              <Plus size={17} /> Add a book
            </button>
          </section>

          {notice && (
            <div className="notice" role="status">
              {notice}
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <section className="stats-grid" aria-label="Collection statistics">
            <div className="stat-card">
              <div className="stat-icon neutral">
                <Library size={19} />
              </div>
              <div>
                <span>Total books</span>
                <strong>{allBooks.length}</strong>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">
                <BookMarked size={19} />
              </div>
              <div>
                <span>Books read</span>
                <strong>{readCount}</strong>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon amber">
                <BookOpen size={19} />
              </div>
              <div>
                <span>Unread books</span>
                <strong>{unreadCount}</strong>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">
                <SlidersHorizontal size={19} />
              </div>
              <div>
                <span>Genres</span>
                <strong>{genres.length}</strong>
              </div>
            </div>
          </section>

          <section className="collection-section">
            <div className="section-heading">
              <div>
                <h2>All books</h2>
                <span>
                  {books.length} {books.length === 1 ? "book" : "books"}
                </span>
              </div>
            </div>
            <div className="filter-bar">
              <div className="search-wrap">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by title, author or genre…"
                  aria-label="Search books"
                />
              </div>
              <select
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
                aria-label="Filter by genre"
              >
                <option value="all">All genres</option>
                {genres.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as "all" | ReadingStatus)
                }
                aria-label="Filter by reading status"
              >
                <option value="all">All statuses</option>
                <option value="read">Read</option>
                <option value="unread">Unread</option>
              </select>
              {hasFilters && (
                <button
                  className="clear-button"
                  type="button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="state-panel">
                <div className="spinner" />
                <p>Loading your collection…</p>
              </div>
            ) : isError ? (
              <div className="state-panel error-panel">
                <BookOpen size={28} />
                <h3>We couldn't load your books</h3>
                <p>
                  {"status" in (error || {})
                    ? "Check that the API server is running and try again."
                    : "Please check your connection and try again."}
                </p>
              </div>
            ) : books.length === 0 ? (
              <div className="state-panel empty-panel">
                <div className="empty-icon">
                  <BookOpen size={30} />
                </div>
                <h3>
                  {hasFilters
                    ? "No books match your filters"
                    : "Your library is waiting"}
                </h3>
                <p>
                  {hasFilters
                    ? "Try a different search or clear your filters."
                    : "Add your first book and start building your personal collection."}
                </p>
                {hasFilters ? (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </button>
                ) : (
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={openAddForm}
                  >
                    <Plus size={16} /> Add your first book
                  </button>
                )}
              </div>
            ) : (
              <div className="book-grid">
                {books.map((book) => (
                  <BookCard
                    key={book._id}
                    book={book}
                    onOpen={setSelectedBook}
                    onEdit={openEditForm}
                    onDelete={handleDeleteBook}
                    onToggleStatus={handleToggleStatus}
                  />
                ))}
              </div>
            )}
          </section>
          <footer className="page-footer">
            A little progress, one page at a time.
          </footer>
        </div>
      </main>

      {showForm && (
        <BookForm
          initialBook={editingBook}
          onSubmit={handleSaveBook}
          onClose={closeForm}
          isSaving={addState.isLoading || updateState.isLoading}
        />
      )}
      {selectedBook && (
        <BookDetails
          book={selectedBook}
          onClose={() => setSelectedBook(undefined)}
          onEdit={openEditForm}
          onDelete={handleDeleteBook}
          onToggleStatus={handleToggleStatus}
        />
      )}
    </div>
  );
};

export default App;
