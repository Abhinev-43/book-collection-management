import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Book, BookFilters, BookInput } from '../../types/book';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  tagTypes: ['Books'],
  endpoints: (builder) => ({
    getBooks: builder.query<Book[], BookFilters>({
      query: (filters) => ({
        url: '/books',
        params: {
          ...(filters.search ? { search: filters.search } : {}),
          ...(filters.genre && filters.genre !== 'all' ? { genre: filters.genre } : {}),
          ...(filters.status && filters.status !== 'all' ? { status: filters.status } : {}),
        },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((book) => ({ type: 'Books' as const, id: book._id })),
              { type: 'Books' as const, id: 'LIST' },
            ]
          : [{ type: 'Books' as const, id: 'LIST' }],
    }),
    getBookById: builder.query<Book, string>({
      query: (id) => `/books/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Books', id }],
    }),
    uploadBookCover: builder.mutation<{ url: string; publicId: string }, FormData>({
      query: (body) => ({ url: '/uploads/book-cover', method: 'POST', body }),
    }),
    addBook: builder.mutation<Book, BookInput>({
      query: (body) => ({ url: '/books', method: 'POST', body }),
      invalidatesTags: [{ type: 'Books', id: 'LIST' }],
    }),
    updateBook: builder.mutation<Book, { id: string; data: Partial<BookInput> }>({
      query: ({ id, data }) => ({ url: `/books/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Books', id },
        { type: 'Books', id: 'LIST' },
      ],
    }),
    deleteBook: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/books/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Books', id },
        { type: 'Books', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetBooksQuery,
  useGetBookByIdQuery,
  useAddBookMutation,
  useUploadBookCoverMutation,
  useUpdateBookMutation,
  useDeleteBookMutation,
} = booksApi;
