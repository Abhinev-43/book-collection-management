export type ReadingStatus = 'read' | 'unread';

export interface Book {
  _id: string;
  title: string;
  author: string;
  genre: string;
  publicationYear?: number;
  coverImage?: string;
  status: ReadingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookInput {
  title: string;
  author: string;
  genre: string;
  publicationYear?: number;
  coverImage?: string;
  status: ReadingStatus;
}

export interface BookFilters {
  search?: string;
  genre?: string;
  status?: ReadingStatus | 'all';
}
