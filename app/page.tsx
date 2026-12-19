import { Suspense } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import { FlashDeals } from "./components/Sections";
import { SizeGuideProvider } from "./components/SizeGuide";
import Footer from "./components/Footer";
import { getProducts } from "./data/products";

async function Deals() {
  const products = await getProducts();
  return <FlashDeals products={products} />;
}

export default function Home() {
  return (
    <SizeGuideProvider>
      <Header />
      <main>
        <Hero />
        <Suspense fallback={<div className="min-h-96" aria-busy="true" />}>
          <Deals />
        </Suspense>
      </main>
      <Footer />
    </SizeGuideProvider>
  );
}
