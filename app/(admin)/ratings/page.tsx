import PageHeading from "../../components/page-heading";
import {
  demoProducts,
  getDemoProductImage,
} from "../../components/products/demo-products";

const ratingCounts = [
  { stars: 5, count: 148 },
  { stars: 4, count: 24 },
  { stars: 3, count: 8 },
  { stars: 2, count: 3 },
  { stars: 1, count: 1 },
];

export default function RatingsPage() {
  return (
    <>
      <PageHeading
        eyebrow="CUSTOMER LOVE"
        title="Product ratings"
        description="A five star feeling, one review at a time."
      />
      <div className="rating-summary panel">
        <div className="overall-rating">
          <strong>4.8</strong>
          <div className="big-stars">★★★★★</div>
          <span>Based on 184 reviews</span>
        </div>
        <div className="rating-bars">
          {ratingCounts.map(({ stars, count }) => (
            <div className="rating-bar" key={stars}>
              <span>{stars} ★</span>
              <div>
                <i style={{ width: `${(count / 184) * 100}%` }} />
              </div>
              <small>{count}</small>
            </div>
          ))}
        </div>
      </div>
      <section className="panel ratings-table">
        <div className="panel-heading">
          <div>
            <h2>Top rated products</h2>
            <p>Customer favorites by average rating.</p>
          </div>
        </div>
        {demoProducts.slice(0, 3).map((product) => (
          <div className="table-row" key={product.name}>
            <span className="table-product">
              <img
                src={getDemoProductImage(product.image)}
                alt=""
              />
              <span>
                <b>{product.name}</b>
                <small>{product.category}</small>
              </span>
            </span>
            <span className="table-rating">★ 4.9</span>
            <span>48 reviews</span>
            <span className="published-pill">Published</span>
          </div>
        ))}
      </section>
    </>
  );
}
