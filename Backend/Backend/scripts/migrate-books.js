import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Book from '../model/Book.js';

dotenv.config();

const migrateBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all books with old schema
    const oldBooks = await Book.find({
      $or: [
        { nhanDe: { $exists: false } },
        { maTaiLieu: { $exists: false } }
      ]
    });

    console.log(`Found ${oldBooks.length} books with old schema`);

    // Migrate each book
    for (const book of oldBooks) {
      const updates = {};

      // Map old fields to new fields
      if (book.title && !book.nhanDe) {
        updates.nhanDe = book.title;
      }
      if (book.bookID && !book.maTaiLieu) {
        updates.maTaiLieu = book.bookID;
      }
      if (book.author && !book.tacGia) {
        updates.tacGia = book.author;
      }
      if (book.category && !book.chuDe) {
        updates.chuDe = book.category;
      }
      // New fields get defaults
      if (!book.dinhDang) {
        updates.dinhDang = 'Sách';
      }
      if (!book.ngonNgu) {
        updates.ngonNgu = 'Tiếng Việt';
      }

      if (Object.keys(updates).length > 0) {
        await Book.findByIdAndUpdate(book._id, updates);
        console.log(`Migrated book: ${updates.nhanDe || updates.maTaiLieu}`);
      }
    }

    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

migrateBooks();
