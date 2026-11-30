import { BookOpen, Pencil, Trash2 } from "lucide-react";
import type { Book } from "../types/book";

interface BookCardProps {
  book: Book;
  onOpen: (book: Book) => void;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
  onToggleStatus: (book: Book) => void;
}

const BookCard = ({
  book,
  onOpen,
  onEdit,
  onDelete,
}: BookCardProps) => (
  <article className="book-card">
    <button
      className="cover-button"
      type="button"
      onClick={() => onOpen(book)}
      aria-label={`View ${book.title}`}
    >
      {book.coverImage ? (
        <img
          className="book-cover"
          src={book.coverImage}
          alt={`${book.title} cover`}
          loading="lazy"
        />
      ) : (
        <div className="cover-placeholder">
          <BookOpen size={34} />
          <span>{book.title.slice(0, 2).toUpperCase()}</span>
        </div>
      )}
    </button>
    <div className="book-card-content">
      <div className="book-card-top">
        <div className="book-copy">
          <button
            className="book-title"
            type="button"
            onClick={() => onOpen(book)}
          >
            {book.title}
          </button>
          <p className="book-author">{book.author}</p>
        </div>
        <div className="card-menu">
          <button
            className="icon-button"
            type="button"
            aria-label={`Edit or delete ${book.title}`}
            onClick={() => onEdit(book)}
          >
            <Pencil size={16} />
          </button>
          <button
            className="icon-button danger-icon"
            type="button"
            aria-label={`Delete ${book.title}`}
            onClick={() => onDelete(book)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className="book-meta">
        <span className="genre-tag">{book.genre || "Uncategorized"}</span>
        {book.publicationYear && <span>{book.publicationYear}</span>}
      </div>
      <span className={`status-button ${book.status}`}>
        <span className="status-dot" />
        {book.status === "read" ? "Read" : "Unread"}
      </span>
    </div>
  </article>
);

export default BookCard;
