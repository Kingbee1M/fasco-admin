export interface DemoProduct {
  name: string;
  category: string;
  price: string;
  stock: number;
  image: string;
  tone: string;
  status: string;
}

export const demoProducts: DemoProduct[] = [
  {
    name: "Linen blend blazer",
    category: "Outerwear",
    price: "$128.00",
    stock: 24,
    image: "photo-1591047139829-d91aecb6caea",
    tone: "#e8e2d8",
    status: "Published",
  },
  {
    name: "Everyday knit top",
    category: "Tops",
    price: "$64.00",
    stock: 38,
    image: "photo-1576566588028-4147f3842f27",
    tone: "#d8d4ce",
    status: "Published",
  },
  {
    name: "The wide-leg trouser",
    category: "Bottoms",
    price: "$92.00",
    stock: 12,
    image: "photo-1506629905607-d9f9f785c1a4",
    tone: "#d9d2c8",
    status: "Low stock",
  },
  {
    name: "Soft structure tote",
    category: "Accessories",
    price: "$78.00",
    stock: 0,
    image: "photo-1544816155-12df9643f363",
    tone: "#d9c9bb",
    status: "Out of stock",
  },
];

export function getDemoProductImage(id: string) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=500&q=85`;
}
