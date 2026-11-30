import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { Book, BookInput, ReadingStatus } from "../types/book";
import { useUploadBookCoverMutation } from "../features/books/booksApi";
import { ImagePlus, X } from "lucide-react";

interface BookFormProps {
  initialBook?: Book;
  onSubmit: (data: BookInput) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}

const emptyForm: BookInput = {
  title: "",
  author: "",
  genre: "",
  publicationYear: undefined,
  coverImage: "",
  status: "unread",
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const BookForm = ({
  initialBook,
  onSubmit,
  onClose,
  isSaving,
}: BookFormProps) => {
  const [form, setForm] = useState<BookInput>(emptyForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [error, setError] = useState("");
  const [uploadBookCover, { isLoading: isUploading }] =
    useUploadBookCoverMutation();

  useEffect(() => {
    if (initialBook) {
      setForm({
        title: initialBook.title,
        author: initialBook.author,
        genre: initialBook.genre || "",
        publicationYear: initialBook.publicationYear,
        coverImage: initialBook.coverImage || "",
        status: initialBook.status,
      });
    } else {
      setForm(emptyForm);
    }
    setSelectedImage(null);
    setError("");
  }, [initialBook]);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl(form.coverImage || "");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage, form.coverImage]);

  const handleChange = (field: keyof BookInput, value: string) => {
    const nextValue =
      field === "publicationYear" ? (value ? Number(value) : undefined) : value;
    if (field === "coverImage") setSelectedImage(null);
    setPreviewFailed(false);
    setForm((current) => ({ ...current, [field]: nextValue }) as BookInput);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setPreviewFailed(false);
    setSelectedImage(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.author.trim()) {
      setError("Please enter both a title and an author.");
      return;
    }
    if (
      form.publicationYear &&
      (form.publicationYear < 0 ||
        form.publicationYear > new Date().getFullYear())
    ) {
      setError("Enter a valid publication year.");
      return;
    }

    setError("");
    try {
      let coverImage = form.coverImage?.trim() || "";

      if (selectedImage) {
        const imageData = new FormData();
        imageData.append("image", selectedImage);
        const uploadedImage = await uploadBookCover(imageData).unwrap();
        coverImage = uploadedImage.url;
      }

      await onSubmit({
        ...form,
        title: form.title.trim(),
        author: form.author.trim(),
        genre: form.genre.trim(),
        coverImage,
      });
    } catch (submitError) {
      const apiMessage =
        submitError && typeof submitError === "object" && "data" in submitError
          ? (submitError as { data?: { message?: string } }).data?.message
          : undefined;
      setError(apiMessage || "The book could not be saved. Please try again.");
    }
  };

  const isBusy = isSaving || isUploading;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isBusy) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">
              {initialBook ? "UPDATE YOUR LIBRARY" : "GROW YOUR LIBRARY"}
            </p>
            <h2 id="form-title">{initialBook ? "Edit book" : "Add a book"}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close form"
            disabled={isBusy}
          >
            <X size={19} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="book-form">
          <label>
            <span className="field-label">
              Book title <span className="required-mark">*</span>
            </span>
            <input
              autoFocus
              value={form.title}
              onChange={(event) => handleChange("title", event.target.value)}
              placeholder="e.g. The Pragmatic Programmer"
              required
              maxLength={160}
            />
          </label>
          <label>
            <span className="field-label">
              Author <span className="required-mark">*</span>
            </span>
            <input
              value={form.author}
              onChange={(event) => handleChange("author", event.target.value)}
              placeholder="Author name"
              required
              maxLength={120}
            />
          </label>
          <div className="form-row">
            <label>
              Genre
              <input
                value={form.genre}
                onChange={(event) => handleChange("genre", event.target.value)}
                placeholder="e.g. Technology"
                maxLength={60}
              />
            </label>
            <label>
              Publication year
              <input
                type="number"
                min="0"
                max={new Date().getFullYear()}
                value={form.publicationYear ?? ""}
                onChange={(event) =>
                  handleChange("publicationYear", event.target.value)
                }
                placeholder="2024"
              />
            </label>
          </div>

          <div className="cover-upload-section">
            <span className="field-label">Book cover image</span>
            <label className="cover-upload-control">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
              <ImagePlus size={17} />
              <span>
                {selectedImage
                  ? "Choose a different image"
                  : "Choose image from device"}
              </span>
            </label>
            <p className="field-help">
              JPG, PNG or WEBP. Maximum file size: 5 MB.
            </p>
            {previewUrl && !previewFailed && (
              <div className="cover-preview-wrap">
                <img
                  className="cover-preview"
                  src={previewUrl}
                  alt="Selected book cover preview"
                  onError={() => setPreviewFailed(true)}
                />
                <span className="cover-preview-caption">Cover preview</span>
              </div>
            )}
            {previewFailed && (
              <p className="field-help field-help-error">
                This image URL could not be loaded. Choose another image or
                check the URL.
              </p>
            )}
            <label>
              Or paste an image URL
              <input
                type="url"
                value={form.coverImage || ""}
                onChange={(event) =>
                  handleChange("coverImage", event.target.value)
                }
                placeholder="https://example.com/book-cover.jpg"
              />
            </label>
          </div>

          <label>
            Reading status
            <select
              value={form.status}
              onChange={(event) =>
                handleChange("status", event.target.value as ReadingStatus)
              }
            >
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={onClose}
              disabled={isBusy}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={isBusy}
            >
              {isUploading
                ? "Uploading cover…"
                : isSaving
                  ? "Saving…"
                  : initialBook
                    ? "Save changes"
                    : "Add book"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default BookForm;
