import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProductCard from "@/components/cards/ProductCard";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

const products = [
  {
    title: "Calculadora de Traços PRO",
    description: "A ferramenta definitiva para engenheiros, arquitetos e construtores que buscam precisão e eficiência na formulação de concreto celular. Otimize seus projetos com cálculos exatos e personalizáveis.",
    price: "R$ 149,90",
    link: "/calculator",
    imgSrc: "https://i.imgur.com/9qB2s6W.png",
    comingSoon: false,
  },
  {
    title: "Consultoria Especializada",
    description: "Nossos especialistas estão prontos para ajudar você a superar desafios e otimizar seus projetos com concreto celular. Obtenha orientação personalizada para garantir os melhores resultados.",
    price: "Em Breve",
    link: "#",
    imgSrc: "https://i.imgur.com/aO4fI2Z.png",
    comingSoon: true,
  },
  {
    title: "Planilha de Precificação",
    description: "Calcule o custo exato de seus projetos de concreto celular com nossa planilha detalhada. Ferramenta essencial para orçamentos precisos e competitivos, garantindo a lucratividade do seu negócio.",
    price: "Em Breve",
    link: "#",
    imgSrc: "https://i.imgur.com/sM3b3aE.png",
    comingSoon: true,
  },
];

const testimonials = [
  {
    name: "João Silva",
    role: "Engenheiro Civil",
    avatar: "https://i.imgur.com/sM3b3aE.png",
    text: "A calculadora de traços transformou a maneira como trabalho. A precisão e a facilidade de uso são incríveis. Recomendo a todos os profissionais da área.",
  },
  {
    name: "Maria Oliveira",
    role: "Arquiteta",
    avatar: "https://i.imgur.com/sM3b3aE.png",
    text: "Com a Concretize, consegui otimizar meus projetos e oferecer soluções mais inovadoras aos meus clientes. O suporte da equipe é excepcional.",
  },
  {
    name: "Carlos Pereira",
    role: "Construtor",
    avatar: "https://i.imgur.com/sM3b3aE.png",
    text: "Nunca foi tão fácil trabalhar com concreto celular. As ferramentas da Concretize são indispensáveis para quem busca qualidade e eficiência na obra.",
  },
];

const features = [
  {
    title: "Precisão Absoluta",
    description: "Nossa calculadora oferece cálculos exatos para garantir a qualidade e a segurança dos seus projetos.",
  },
  {
    title: "Economia de Tempo e Dinheiro",
    description: "Otimize o uso de materiais e reduza o tempo de planejamento com nossas ferramentas inteligentes.",
  },
  {
    title: "Suporte Especializado",
    description: "Conte com nossa equipe de especialistas para tirar dúvidas e obter as melhores soluções.",
  },
  {
    title: "Inovação e Tecnologia",
    description: "Utilizamos as tecnologias mais avançadas para oferecer ferramentas que realmente fazem a diferença.",
  },
];

const AnimatedSection: React.FC<{ children: React.ReactNode; className?: string; id?: string }> = ({ children, className, id }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <motion.section
      id={id}
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 50 }}
      transition={{ duration: 0.8 }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

const Index: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <main className="flex-grow">
        <AnimatedSection className="bg-gradient-to-b from-primary/5 to-background pt-32 pb-16 text-center">
          <div className="container mx-auto px-4">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl font-extrabold tracking-tight text-primary sm:text-6xl md:text-7xl"
            >
              Inovação em Concreto Celular
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
            >
              Ferramentas e soluções completas para seus projetos de construção. Precisão, eficiência e suporte especializado em um só lugar.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-8"
            >
              <Button size="lg" className="text-lg">
                Comece Agora
              </Button>
            </motion.div>
          </div>
        </AnimatedSection>

        <AnimatedSection id="features" className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-4xl font-bold text-primary">Nossas Vantagens</h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className="rounded-lg border border-border bg-card p-6 text-center shadow-md"
                >
                  <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection id="products" className="bg-primary/5 py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-4xl font-bold text-primary">Nossos Produtos</h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.title}
                  title={product.title}
                  description={product.description}
                  price={product.price}
                  link={product.link}
                  imgSrc={product.imgSrc}
                  comingSoon={product.comingSoon}
                />
              ))}
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection id="testimonials" className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-4xl font-bold text-primary">Depoimentos</h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className="rounded-lg border border-border bg-card p-6 shadow-md"
                >
                  <div className="flex items-center">
                    <Avatar className="mr-4">
                      <AvatarImage src={testimonial.avatar} />
                      <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-muted-foreground">{testimonial.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection id="contact" className="bg-primary/5 py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-4xl font-bold text-primary">Contato</h2>
            <div className="mx-auto max-w-lg">
              <form className="space-y-4">
                <Input placeholder="Nome" />
                <Input type="email" placeholder="Email" />
                <Textarea placeholder="Sua mensagem" />
                <Button type="submit" className="w-full">
                  Enviar Mensagem
                </Button>
              </form>
            </div>
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default Index;