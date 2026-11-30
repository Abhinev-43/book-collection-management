import { ArrowLeft, BookOpen, Pencil, Trash2, X } from 'lucide-react';
import type { Book } from '../types/book';

interface BookDetailsProps {
  book: Book;
  onClose: () => void;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
  onToggleStatus: (book: Book) => void;
}

const BookDetails = ({ book, onClose, onEdit, onDelete, onToggleStatus }: BookDetailsProps) => (
  <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section className="modal detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="modal-heading">
        <button className="text-button" type="button" onClick={onClose}><ArrowLeft size={16} /> Back to library</button>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close details"><X size={19} /></button>
      </div>
      <div className="detail-content">
        {book.coverImage ? <img className="detail-cover" src={book.coverImage} alt={`${book.title} cover`} /> : <div className="detail-cover cover-placeholder"><BookOpen size={40} /></div>}
        <div className="detail-info">
          <p className="eyebrow">BOOK DETAILS</p>
          <h2 id="detail-title">{book.title}</h2>
          <p className="detail-author">by {book.author}</p>
          <dl className="detail-list">
            <div><dt>Genre</dt><dd>{book.genre || 'Not specified'}</dd></div>
            <div><dt>Publication year</dt><dd>{book.publicationYear || 'Not specified'}</dd></div>
            <div><dt>Reading status</dt><dd><span className={`status-pill ${book.status}`}>{book.status === 'read' ? 'Read' : 'Unread'}</span></dd></div>
          </dl>
          <div className="detail-actions">
            <button className="button button-primary" type="button" onClick={() => onEdit(book)}><Pencil size={16} /> Edit book</button>
            <button className="button button-secondary" type="button" onClick={() => onToggleStatus(book)}>Mark as {book.status === 'read' ? 'unread' : 'read'}</button>
            <button className="button button-danger" type="button" onClick={() => onDelete(book)}><Trash2 size={16} /> Delete</button>
          </div>
        </div>
      </div>
    </section>
  </div>
);

export default BookDetails;
