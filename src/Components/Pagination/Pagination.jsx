import React from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";

const Pagination = ({ page, perPage, total, onChange }) => {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  const first = (page - 1) * perPage + 1;

  return (
    <nav className="pagination" aria-label="Meeting pages">
      <span>
        {first}–{Math.min(page * perPage, total)} of {total}
      </span>
      <button
        type="button"
        className="icon-btn"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <MdChevronLeft />
      </button>
      <button
        type="button"
        className="icon-btn"
        aria-label="Next page"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
      >
        <MdChevronRight />
      </button>
    </nav>
  );
};

export default Pagination;
