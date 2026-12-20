export function startHereGuide(input: {
  businessName: string;
  liveUrl: string;
  editUrl: string;
}): string {
  return `START HERE
Your New Website: Step-by-Step Guide (What to Do Next)
=====================================================

Congratulations. ${input.businessName} now has a live website.
Keep this file. It has the two links you need.

Your live website:
${input.liveUrl}

Your private edit link:
${input.editUrl}

Step 1 — Bookmark and save your private edit link
Open the private edit link above and bookmark it.
You can come back to that exact link anytime to update your site.
Do not post the private edit link on Google, Instagram, or Facebook.
That link is only for you.

Step 2 — Check and customize your details
Open your private edit link.
Update your phone number, business hours, services, prices, or tagline.
Click Save changes. The live website updates immediately.

Step 3 — Put your new website link everywhere
Copy your live website link:
${input.liveUrl}

Paste it into:
- Your Google Business Profile / Google Maps listing
- Your Instagram bio
- Your Facebook bio
- Your text-message signature

That way customers can find you and request a quote.

Step 4 — Optional: use your own .com domain
This step is optional. Your live website already works.

Easiest option:
1. Buy a domain on Namecheap or GoDaddy.
2. In that company's domain settings, forward the domain to:
   ${input.liveUrl}

Or host the files yourself:
1. Download the website .zip from your private edit page.
2. Unzip it.
3. Open https://app.netlify.com/drop
4. Drag the unzipped folder onto the page. Keep the photos folder next to index.html.
5. Netlify will give you a free web address. You can later connect your .com there.

Need the live site again?
${input.liveUrl}
`;
}
