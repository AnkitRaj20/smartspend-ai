import { Link } from "react-router-dom";
import { TrendingUp, Heart } from "lucide-react";

const FOOTER_LINKS = {
  Product: [
    { name: "Features", href: "#features" },
    { name: "How It Works", href: "#how-it-works" },
  ],
};

const Footer = () => {
  return (
    <footer className="relative border-t border-border/50 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Top section */}
        <div className="flex flex-col items-center text-center gap-10 mb-12">
          {/* Brand column */}
          <div className="max-w-md flex flex-col items-center">
            <Link to="/" className="flex items-center gap-2.5 mb-5 group">
              <div className="w-9 h-9 rounded-xl overflow-hidden shadow-soft group-hover:scale-105 transition-transform">
                <img src="/logo.png" alt="FinoRyx Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-display font-bold text-xl text-foreground">
                Fino<span className="text-gradient">Ryx</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AI-powered expense tracking and financial planning for modern
              Indians. Track smarter, spend wiser.
            </p>
          </div>

          {/* Links columns */}
          <div className="flex flex-col items-center">
            {Object.entries(FOOTER_LINKS).map(([category, links]) => (
              <div key={category} className="flex flex-col items-center">
                <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">
                  {category}
                </h4>
                <ul className="flex items-center justify-center gap-6">
                  {links.map((link) => (
                    <li key={link.name}>
                      {link.href.startsWith("#") || link.href === "#" ? (
                        <a
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                        >
                          {link.name}
                        </a>
                      ) : (
                        <Link
                          to={link.href}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                        >
                          {link.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border/50 pt-8 flex justify-center">
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-1.5 text-center">
            © {new Date().getFullYear()} FinoRyx. Made with{" "}
            <Heart className="w-3.5 h-3.5 text-destructive fill-destructive" /> in
            India.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
