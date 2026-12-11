import { useLang } from "../../i18n/LanguageContext";
import "./CataloguePagination.css";

export default function CataloguePagination({ currentPage, totalPages, setCurrentPage }) {
  const { t } = useLang();
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="pagination">
      <button
        className="pagination__btn pagination__btn--arrow"
        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
        disabled={currentPage === 1}
        aria-label={t("cat.prev")}
      >
        ←
      </button>

      {pages.map((page) => (
        <button
          key={page}
          className={`pagination__btn ${currentPage === page ? "pagination__btn--active" : ""}`}
          onClick={() => setCurrentPage(page)}
          aria-current={currentPage === page ? "page" : undefined}
        >
          {page}
        </button>
      ))}

      <button
        className="pagination__btn pagination__btn--arrow"
        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
        disabled={currentPage === totalPages}
        aria-label={t("cat.next")}
      >
        →
      </button>
    </div>
  );
}