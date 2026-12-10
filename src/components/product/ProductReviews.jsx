import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../i18n/LanguageContext";
import { deleteReview, getReviews, saveReview } from "../../services/productService";
import { apiError, formatDate } from "../../lib/format";
import Stars from "../ui/Stars";
import "./ProductReviews.css";

export default function ProductReviews({ slug, navigate }) {
  const { t, lang } = useLang();
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState({ summary: { average: null, count: 0 }, results: [] });
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const load = () => getReviews(slug).then(setData).catch(() => {});
  useEffect(() => { load(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const mine = data.results.find((r) => r.is_mine);

  const startEdit = () => {
    if (!isAuthenticated) { navigate("login"); return; }
    setRating(mine?.rating || 0);
    setComment(mine?.comment || "");
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) { setError("★ 1 – 5"); return; }
    setSending(true);
    setError("");
    try {
      await saveReview(slug, rating, comment);
      setOpen(false);
      await load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSending(false);
    }
  };

  const remove = async () => {
    await deleteReview(slug).catch(() => {});
    setOpen(false);
    load();
  };

  return (
    <section className="reviews" id="avis">
      <div className="reviews__header">
        <div>
          <h2 className="reviews__title">{t("reviews.title")}</h2>
          {data.summary.count > 0 && (
            <div className="reviews__summary">
              <span className="reviews__average">{data.summary.average}</span>
              <Stars value={data.summary.average} />
              <span className="reviews__count">{t("reviews.count", { n: data.summary.count })}</span>
            </div>
          )}
        </div>
        {!open && (
          <button className="btn btn--outline reviews__write" onClick={startEdit}>
            {mine ? t("reviews.edit") : t("reviews.write")}
          </button>
        )}
      </div>

      {open && (
        <form className="reviews__form" onSubmit={submit}>
          <Stars value={rating} onChange={setRating} />
          <textarea
            className="reviews__textarea"
            placeholder={t("reviews.comment")}
            value={comment}
            maxLength={2000}
            onChange={(e) => setComment(e.target.value)}
          />
          {error && <p className="reviews__error">{error}</p>}
          <div className="reviews__actions">
            <button className="btn btn-primary" disabled={sending}>{t("reviews.send")}</button>
            <button type="button" className="btn btn--outline" onClick={() => setOpen(false)}>{t("common.cancel")}</button>
            {mine && <button type="button" className="reviews__delete" onClick={remove}>{t("reviews.delete")}</button>}
          </div>
        </form>
      )}

      {data.results.length === 0 ? (
        <p className="reviews__empty">{t("reviews.none")}</p>
      ) : (
        <ul className="reviews__list">
          {data.results.map((r) => (
            <li key={r.id} className="reviews__item">
              <div className="reviews__item-head">
                <Stars value={r.rating} small />
                <strong>{r.author}</strong>
                {r.verified_purchase && <span className="reviews__verified">✓ {t("reviews.verified")}</span>}
                <span className="reviews__date">{formatDate(r.created_at, lang)}</span>
              </div>
              {r.comment && <p className="reviews__comment">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
