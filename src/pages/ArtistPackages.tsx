import Layout from "@/components/Layout";
import PackagesEditor from "@/components/artist/PackagesEditor";

const ArtistPackages = () => (
  <Layout>
    <section className="section-padding">
      <div className="container mx-auto max-w-4xl">
        <PackagesEditor />
      </div>
    </section>
  </Layout>
);

export default ArtistPackages;
