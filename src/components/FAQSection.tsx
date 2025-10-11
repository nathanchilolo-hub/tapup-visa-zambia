import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How do I create a virtual card?",
    answer: "Simply sign up, verify your identity with a government-issued ID, connect your mobile money account (MTN, Airtel, or Zamtel), pay a one-time K10 service charge, and your virtual Visa card will be created instantly."
  },
  {
    question: "Which mobile money providers are supported?",
    answer: "We currently support MTN, Airtel, and Zamtel mobile money accounts in Zambia. You can use any of these providers to fund and create your virtual card."
  },
  {
    question: "Is my information secure?",
    answer: "Yes, absolutely. We use bank-level encryption to protect all your personal and financial information. Your ID documents and payment details are stored securely and never shared with third parties."
  },
  {
    question: "Where can I use my virtual card?",
    answer: "Your TapUp virtual Visa card works anywhere online that accepts Visa payments. This includes Netflix, Spotify, Amazon, AliExpress, and thousands of other international online merchants."
  },
  {
    question: "How much does it cost?",
    answer: "There's a one-time service charge of K10 to create your virtual card. After that, you only pay for what you load onto your card. No monthly fees or hidden charges."
  },
  {
    question: "How long does it take to get my card?",
    answer: "Once you complete the identity verification and payment, your virtual card is created instantly - usually in less than 30 seconds. You'll receive your card number, CVV, and expiry date immediately."
  }
];

const FAQSection = () => {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Frequently Asked{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to know about TapUp
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-card border border-border rounded-lg px-6 shadow-sm hover:shadow-[var(--shadow-card)] transition-shadow"
              >
                <AccordionTrigger className="text-left font-semibold hover:text-primary">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
