import { Link } from "react-router-dom";
import { Sparkles, Heart } from "lucide-react";

const Footer = () => (
  <footer className="teal-gradient text-primary-foreground">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-6 w-6 text-secondary" />
            <span className="text-lg font-bold">Rupnagor</span>
          </div>
          <p className="text-sm opacity-80">Your Dream Bridal Look, Just 5 Minutes Away. Bangladesh's #1 Bridal Beauty Marketplace.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">For Brides</h4>
          <div className="flex flex-col gap-2 text-sm opacity-80">
            <Link to="/artists" className="hover:opacity-100 transition-opacity">Find Artists</Link>
            <Link to="/customer-signup" className="hover:opacity-100 transition-opacity">Sign Up</Link>
            <span>How It Works</span>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">For Artists</h4>
          <div className="flex flex-col gap-2 text-sm opacity-80">
            <Link to="/artist-signup" className="hover:opacity-100 transition-opacity">Join as Artist</Link>
            <span>Artist Dashboard</span>
            <span>Pricing</span>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Support</h4>
          <div className="flex flex-col gap-2 text-sm opacity-80">
            <span>help@rupnagor.com</span>
            <span>+880 1234 567890</span>
            <span>Dhaka, Bangladesh</span>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center text-sm opacity-70">
        <p className="flex items-center justify-center gap-1">
          © Rupnagor.com ২০২৬
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
