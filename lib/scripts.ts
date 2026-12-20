export function smsScript(input: {
  name: string;
  previewUrl: string;
  price?: string;
}): string {
  return `Hey ${input.name}, I came across your page on Google Maps and noticed you didn't have a website up yet, so I went ahead and built a custom preview for you: ${input.previewUrl}\n\nIt's already set up with your business details, service list, photos, and a quote form so customers can reach you easily, with sample photos you can swap for your own anytime. We specialize in clean, fast websites for local service businesses nationwide: you see a live preview first, checkout is securely handled by Stripe, and there are no monthly fees. If you like it, it's ${input.price ?? "$249"} one-time (no monthly fees)—the second you claim it, the preview banner comes off, you get a simple step-by-step guide + your own editor to update your phone, prices, or hours anytime, and a 1-click download if you ever want to hook up your own .com domain. Zero pressure, just figured I'd send it over!`;
}

export function dmScript(input: {
  name: string;
  city: string;
  state: string;
  previewUrl: string;
  price?: string;
}): string {
  return `Hi ${input.name} — I put together a free live website preview for your ${input.city}, ${input.state} business: ${input.previewUrl}. It uses your real name, phone, and service area, and it is built to open cleanly on a phone. If you want it launched on your domain, it is ${input.price ?? "$249"} one-time with no monthly agency fee. Happy to walk you through it if useful.`;
}

export function emailScript(input: {
  name: string;
  city: string;
  state: string;
  previewUrl: string;
  price?: string;
}): string {
  return `Subject: Free website preview for ${input.name}

Hi ${input.name},

I built a free live website preview for your ${input.city}, ${input.state} business:
${input.previewUrl}

It uses your real name, phone, and service area, and it is designed to open cleanly on a phone. If you want it launched on your domain, it is ${input.price ?? "$249"} one-time with no monthly agency fee.

Happy to walk you through it if useful.`;
}
