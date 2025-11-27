import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Software Engineer",
    avatar: "PS",
    content: "Finally an expense tracker that doesn't feel like work! The voice input is a game-changer for me.",
    rating: 5,
  },
  {
    name: "Rahul Patel",
    role: "Freelance Designer",
    avatar: "RP",
    content: "As a freelancer, tracking multiple income sources was chaos. SpendWise makes it effortless.",
    rating: 5,
  },
  {
    name: "Ananya Gupta",
    role: "MBA Student",
    avatar: "AG",
    content: "The AI advisor helped me understand the 50-30-20 rule and actually stick to it. Love it!",
    rating: 5,
  },
  {
    name: "Vikram Singh",
    role: "Business Owner",
    avatar: "VS",
    content: "The investment tracking combined with expense management is exactly what I needed. Brilliant app!",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  return (
    <section id="testimonials" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Loved by{" "}
            <span className="text-gradient">Thousands</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            See what our users say about taking control of their finances.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
};

const TestimonialCard = ({
  name,
  role,
  avatar,
  content,
  rating,
}: {
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
}) => (
  <div className="p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-large transition-all duration-300">
    <div className="flex items-center gap-1 mb-4">
      {Array.from({ length: rating }).map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-warning text-warning" />
      ))}
    </div>
    
    <p className="text-foreground mb-6 leading-relaxed">"{content}"</p>
    
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
        {avatar}
      </div>
      <div>
        <p className="font-semibold text-foreground text-sm">{name}</p>
        <p className="text-muted-foreground text-xs">{role}</p>
      </div>
    </div>
  </div>
);

export default TestimonialsSection;
