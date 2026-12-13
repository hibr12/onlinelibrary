export default function Availability({ book }) {
  if (book.copies == null) return null;
  const free = Math.max(0, book.copies - book.borrowed - book.waiting);
  return <p>{free} of {book.copies} available · {book.waiting} waiting</p>;
}
