import Image from "next/image";

export function ClientShowcase() {
  return (
    <section
      aria-labelledby="clients-heading"
      className="mx-auto mt-16 w-full max-w-7xl border-t border-border pt-10 md:mt-20 md:pt-12"
    >
      <div className="text-center">
        <p className="font-mono text-[10px] tracking-wider text-muted-foreground">
          CLIENTS
        </p>
        <h2
          id="clients-heading"
          className="mt-2 text-2xl font-semibold tracking-tight"
        >
          Developed &amp; shipped for
        </h2>
      </div>
      <div className="mt-6 flex justify-center">
        <Image
          src="/shipped/prism_paddle_kayaking_black.png"
          alt="Prism Paddle Kayaking"
          width={200}
          height={200}
          className="h-40 w-40 object-contain dark:hidden"
        />
        <Image
          src="/shipped/prism_paddle_kayaking_white.png"
          alt="Prism Paddle Kayaking"
          width={200}
          height={200}
          className="hidden h-40 w-40 object-contain dark:block"
        />
      </div>
    </section>
  );
}
