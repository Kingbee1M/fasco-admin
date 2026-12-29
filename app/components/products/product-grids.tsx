import Link from "next/link";
import {
  formatPriceFromKobo,
  getProductStockStatus,
} from "@/shared/store/productSlice";
import type { AdminProduct } from "@/types/product.types";
import {
  demoProducts,
  getDemoProductImage,
  type DemoProduct,
} from "./demo-products";

export function AdminProductGrid({ products }: { products: AdminProduct[] }) {
  return (
    <div className="product-grid product-grid-roomy">
      {products.length ? (
        products.map((product) => {
          const status = getProductStockStatus(product);
          const statusLabel =
            status === "low_stock"
              ? "Low stock"
              : status === "out_of_stock"
                ? "Out of stock"
                : status === "archived"
                  ? "Archived"
                  : "Published";

          return (
            <Link
              className="product-card-link block cursor-pointer text-inherit no-underline"
              href={`/products/${encodeURIComponent(product.id)}`}
              key={product.id}
            >
            <article className="product-card">
              <div
                className="product-photo"
                style={{ backgroundColor: "#e8e2d8" }}
              >
                {product.coverImage?.url ? (
                  <img src={product.coverImage.url} alt={product.title} />
                ) : (
                  <div className="product-image-placeholder">No image</div>
                )}
                {status !== "in_stock" && (
                  <span
                    className={`stock-badge ${
                      status === "low_stock" ? "low-stock" : "out-stock"
                    }`}
                  >
                    {statusLabel}
                  </span>
                )}
              </div>
              <div className="product-info">
                <div className="product-title-row">
                  <div>
                    <h3>{product.title}</h3>
                    <p>
                      {product.tags?.map((tag) => tag.tagName).join(", ") ||
                        product.sku}
                    </p>
                  </div>
                  <span className="product-price">
                    {formatPriceFromKobo(product.priceInKobo)}
                  </span>
                </div>
                <div className="product-meta">
                  <span>
                    <i className="stock-dot" />{" "}
                    {product.numberInStock
                      ? `${product.numberInStock} in stock`
                      : "Out of stock"}
                  </span>
                </div>
              </div>
            </article>
            </Link>
          );
        })
      ) : (
        <div className="empty-state">Nothing to see here just yet.</div>
      )}
    </div>
  );
}

export function DemoProductGrid({
  products,
}: {
  products: DemoProduct[];
}) {
  return (
    <div className="product-grid product-grid-roomy">
      {products.map((product) => (
        <article className="product-card" key={product.name}>
          <div
            className="product-photo"
            style={{ backgroundColor: product.tone }}
          >
            <img
              src={getDemoProductImage(product.image)}
              alt={product.name}
            />
          </div>
          <div className="product-info">
            <div className="product-title-row">
              <div>
                <h3>{product.name}</h3>
                <p>{product.category}</p>
              </div>
              <span className="product-price">{product.price}</span>
            </div>
            <div className="product-meta">
              <span>
                <i className="stock-dot" />{" "}
                {product.stock
                  ? `${product.stock} in stock`
                  : "Out of stock"}
              </span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export { demoProducts };
