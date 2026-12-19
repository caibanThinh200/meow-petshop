import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import ProductDetail from "@/app/components/ProductDetail";
import { SizeGuideProvider } from "@/app/components/SizeGuide";
import { getProductBySlug, getProducts } from "@/app/data/products";

function plainText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm | Meow Petshop",
    };
  }
  return {
    title: `${product.name} | Meow Petshop`,
    description: plainText(product.descriptionHtml),
    openGraph: {
      title: `${product.name} | Meow Petshop`,
      description: plainText(product.descriptionHtml),
      images: [
        {
          url: product.src,
          alt: product.name,
        },
      ],
    },
  };
}

async function ProductContent({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetail product={product} />;
}

export default function ProductPage({ params }: PageProps) {
  return (
    <SizeGuideProvider>
      <Header />
      <main className="bg-cream min-h-[calc(100vh-200px)]">
        <Suspense fallback={<div className="min-h-96" aria-busy="true" />}>
          <ProductContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </SizeGuideProvider>
  );
}
