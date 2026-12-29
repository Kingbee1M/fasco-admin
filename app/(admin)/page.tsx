import {
  DemoProductGrid,
  demoProducts,
} from "../components/products/product-grids";
import PageHeading from "../components/page-heading";

const metrics = [
  { label: "Total sales", value: "$12,840.00", change: "+12.8%" },
  { label: "Orders", value: "248", change: "+8.2%" },
  { label: "Products", value: "24", change: "+2 this week" },
  { label: "Avg. order value", value: "$51.77", change: "+4.6%" },
];

const recentOrders = [
  {
    initials: "AM",
    name: "Amelia Morgan",
    color: "#e6d9ce",
    id: "#SF-2048",
    price: "$128.00",
  },
  {
    initials: "JK",
    name: "Jordan Kim",
    color: "#d9e0d8",
    id: "#SF-2047",
    price: "$64.00",
  },
  {
    initials: "SP",
    name: "Sofia Patel",
    color: "#e4dfe7",
    id: "#SF-2046",
    price: "$216.00",
  },
  {
    initials: "ER",
    name: "Elliot Reed",
    color: "#e4d8d4",
    id: "#SF-2045",
    price: "$92.00",
  },
];

export default function OverviewPage() {
  return (
    <>
      <PageHeading
        eyebrow="MONDAY, MAY 19, 2025"
        title="Good morning, Jamie ✳"
        description="Here’s what’s happening with your store today."
        action={
          <button className="button button-light">
            ↗ &nbsp; View storefront
          </button>
        }
      />

      <div className="metric-grid">
        {metrics.map(({ label, value, change }) => (
          <div className="metric-card" key={label}>
            <div className="metric-top">
              {label}
              <span>···</span>
            </div>
            <div className="metric-value">{value}</div>
            <div className="metric-change">
              ↑ {change} <small>vs. last week</small>
            </div>
          </div>
        ))}
      </div>

      <div className="overview-grid">
        <section className="panel sales-panel">
          <div className="panel-heading">
            <div>
              <h2>Sales overview</h2>
              <p>A little look at how your store is doing.</p>
            </div>
            <select className="select-pill">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="sales-total">
            $12,840.00 <span>↑ 12.8%</span>
          </div>
          <div className="chart">
            <div className="chart-y">
              <span>$4k</span>
              <span>$3k</span>
              <span>$2k</span>
              <span>$1k</span>
              <span>$0</span>
            </div>
            <div className="chart-content">
              <div className="grid-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <svg
                className="sales-svg"
                viewBox="0 0 700 190"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 153 C38 151 49 126 88 132 S143 150 175 116 S220 121 262 98 S315 117 350 87 S401 103 438 62 S491 80 525 66 S581 83 613 39 S671 58 700 18"
                  fill="none"
                  stroke="#a89076"
                  strokeWidth="3"
                />
              </svg>
              <div className="chart-x">
                <span>May 13</span>
                <span>May 14</span>
                <span>May 15</span>
                <span>May 16</span>
                <span>May 17</span>
                <span>May 18</span>
                <span>May 19</span>
              </div>
            </div>
          </div>
        </section>

        <section className="panel orders-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent orders</h2>
              <p>Your latest customer orders.</p>
            </div>
            <button className="text-button">View all ↗</button>
          </div>
          {recentOrders.map(({ initials, name, color, id, price }) => (
            <div className="order-row" key={id}>
              <span
                className="customer-avatar"
                style={{ background: color }}
              >
                {initials}
              </span>
              <span className="order-customer">
                <b>{name}</b>
                <small>{id}</small>
              </span>
              <span className="order-total">
                <b>{price}</b>
                <small className="paid">● Paid</small>
              </span>
            </div>
          ))}
        </section>
      </div>

      <section className="panel products-panel">
        <div className="panel-heading">
          <div>
            <h2>Best sellers</h2>
            <p>Your customer favorites, all in one place.</p>
          </div>
        </div>
        <DemoProductGrid products={demoProducts.slice(0, 3)} />
      </section>
    </>
  );
}
