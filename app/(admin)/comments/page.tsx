import PageHeading from "../../components/page-heading";

const comments = [
  {
    initials: "AM",
    name: "Amelia Morgan",
    color: "#e8ddd3",
    product: "Linen blend blazer",
    text: "The fit is beautiful and the quality is even better than I expected. True to size!",
  },
  {
    initials: "JL",
    name: "Jordan Lee",
    color: "#d9e1dc",
    product: "Everyday knit top",
    text: "Such a lovely, soft fabric. I’ve already ordered it in another color.",
  },
  {
    initials: "SR",
    name: "Sofia Rivera",
    color: "#e5dfe5",
    product: "The wide-leg trouser",
    text: "Great silhouette. Would love to see this in a longer inseam too.",
  },
];

export default function CommentsPage() {
  return (
    <>
      <PageHeading
        eyebrow="CUSTOMER LOVE"
        title="Product comments"
        description="Thoughtful words from your lovely customers."
      />
      <div className="comments-list">
        {comments.map(({ initials, name, color, product, text }) => (
          <article className="panel comment-card" key={name}>
            <div className="comment-head">
              <span
                className="customer-avatar"
                style={{ background: color }}
              >
                {initials}
              </span>
              <span className="comment-person">
                <b>{name}</b>
                <small>Today, 10:42 AM</small>
              </span>
              <span className="comment-product">
                on <b>{product}</b>
              </span>
              <div className="comment-stars">★★★★★</div>
            </div>
            <p className="comment-text">“{text}”</p>
            <div className="comment-foot">
              <span className="unreplied">● &nbsp;Needs a reply</span>
              <button className="text-button">Reply</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
