import { Star, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "Software Engineer",
    company: "Bengaluru",
    initials: "PS",
    rating: 5,
    content:
      "The voice input is a complete game-changer. I just say what I spent while walking out of the restaurant and it's logged instantly. No other app has this.",
    highlight: "Voice input is a complete game-changer",
  },
  {
    name: "Rahul Patel",
    role: "Freelance Designer",
    company: "Mumbai",
    initials: "RP",
    rating: 5,
    content:
      "As a freelancer managing 3 clients + personal money, I was in chaos. FinoRyx's multi-account tracking and group splits fixed everything in one app.",
    highlight: null,
  },
  {
    name: "Ananya Gupta",
    role: "MBA Student",
    company: "Delhi",
    initials: "AG",
    rating: 5,
    content:
      "The AI advisor actually helped me understand and stick to the 50-30-20 rule for the first time. It shows personalized advice based on my actual spending — not generic tips.",
    highlight: "Personalized advice based on my actual spending",
  },
  {
    name: "Vikram Singh",
    role: "Business Owner",
    company: "Pune",
    initials: "VS",
    rating: 5,
    content:
      "I track my business expenses, personal spending, and investments all in one place. The investment portfolio view shows my net worth updating in real-time. Brilliant.",
    highlight: null,
  },
  {
    name: "Kavya Nair",
    role: "Product Manager",
    company: "Hyderabad",
    initials: "KN",
    rating: 5,
    content:
      "The budget alert at 80% saved me twice last month. I got the notification, checked the breakdown, and cut spending on dining. Actually changed my habits.",
    highlight: "Actually changed my habits",
  },
  {
    name: "Arjun Mehta",
    role: "Medical Student",
    company: "Chennai",
    initials: "AM",
    rating: 5,
    content:
      "I use the group split for my flatmates. No more spreadsheets, no more awkward reminder texts. Everyone sees what they owe and pays up. Life changed.",
    highlight: null,
  },
];

const TestimonialsSection = () => {
  return (
    <section
      id="testimonials"
      className="py-24 lg:py-32 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-secondary/20 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-warning/10 border border-warning/20 text-warning text-xs font-semibold mb-5 uppercase tracking-wider">
            Real Users, Real Results
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-5 leading-tight">
            Loved by{" "}
            <span className="text-gradient">thousands of Indians</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From students to business owners — here's what they say about
            taking control of their money.
          </p>

          {/* Rating bar */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-warning text-warning" />
              ))}
            </div>
            <span className="font-bold text-foreground text-lg">4.9 / 5.0</span>
            <span className="text-muted-foreground text-sm">(2,400+ reviews)</span>
          </div>
        </div>

        {/* Testimonial grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-7xl mx-auto">
          {TESTIMONIALS.map((t, i) => (
            <TestimonialCard key={i} testimonial={t} />
          ))}
        </div>
      </div>
    </section>
  );
};

const TestimonialCard = ({
  testimonial,
}: {
  testimonial: (typeof TESTIMONIALS)[0];
}) => (
  <div className="group flex flex-col p-6 rounded-2xl bg-card border border-border hover:border-primary/25 hover:shadow-large transition-all duration-300">
    {/* Quote icon */}
    <div className="mb-4">
      <Quote className="w-7 h-7 text-primary/30 group-hover:text-primary/50 transition-colors" />
    </div>

    {/* Stars */}
    <div className="flex gap-1 mb-4">
      {Array.from({ length: testimonial.rating }).map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-warning text-warning" />
      ))}
    </div>

    {/* Content */}
    <p className="text-foreground leading-relaxed mb-5 flex-1 text-sm">
      {testimonial.highlight ? (
        <>
          {testimonial.content.split(testimonial.highlight)[0]}
          <strong className="text-primary font-semibold">
            {testimonial.highlight}
          </strong>
          {testimonial.content.split(testimonial.highlight)[1]}
        </>
      ) : (
        testimonial.content
      )}
    </p>

    {/* Author */}
    <div className="flex items-center gap-3 pt-4 border-t border-border/50">
      <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
        {testimonial.initials}
      </div>
      <div>
        <p className="font-semibold text-foreground text-sm">{testimonial.name}</p>
        <p className="text-muted-foreground text-xs">
          {testimonial.role} · {testimonial.company}
        </p>
      </div>
    </div>
  </div>
);

export default TestimonialsSection;
