import { BRAND, PRODUCT, CITY, AUDIENCE, HANDLE, WHATSAPP, NAME, NICHE } from '../fields.js';

const businessTools = [
  // ---------------------------------------------------------------------------
  {
    slug: 'rate-card-template',
    title: 'Creator Rate Card Template',
    category: 'Brand & Business',
    type: 'template',
    niches: ['all'],
    badge: 'Popular',
    summary: 'Work out what to charge brands, build a professional rate card, and set the terms that protect you.',
    outcome: 'A rate card you can send to any brand today, with prices you can defend.',
    minutes: 25,
    level: 'Intermediate',
    platforms: ['Brand deals', 'Sponsorships'],
    fields: [NAME, HANDLE, NICHE, CITY],
    sections: [
      {
        id: 'price',
        title: 'Work out your base price',
        kind: 'steps',
        items: [
          { title: 'Start with your time', text: 'Count every hour: concept, shoot, edit, revisions, posting and reporting. Multiply by the hourly rate you need to earn.' },
          { title: 'Add costs', text: 'Props, data, transport, location, outfits, editing apps.' },
          { title: 'Adjust for value', text: 'Higher engagement, a specific audience (e.g. brides in {{city}}) and strong past results all justify charging more.' },
          { title: 'Price usage separately', text: 'If the brand wants to use your content in ads or on their page, that is an extra fee on top of creation.' },
        ],
      },
      {
        id: 'card',
        title: 'Your rate card',
        intro: 'Fill in your own prices. The structure is what makes it look professional.',
        kind: 'table',
        columns: ['Deliverable', 'Includes', 'Price'],
        rows: [
          ['Instagram Story set', '3 frames, link sticker, 24h live', '₦[price]'],
          ['Feed post or carousel', '1 post, caption, 2 revisions', '₦[price]'],
          ['Reel / TikTok', '15–60s video, 1 revision', '₦[price]'],
          ['UGC video (no posting)', 'Video delivered to brand to use', '₦[price]'],
          ['Usage rights', 'Brand may run your content as ads, per 30 days', '+[%] of fee'],
          ['Bundle', '1 Reel + 3 Stories + 1 post', '₦[price] (save [%])'],
        ],
      },
      {
        id: 'header',
        title: 'Rate card header',
        kind: 'copy',
        items: [
          { text: '{{name}} | {{niche}} creator\n{{handle}} · {{city}}\n\nAudience: [followers] followers · [main age range] · [top locations]\nAverage Reel views: [number] · Engagement: [rate]%\nPast partners: [brand], [brand], [brand]' },
        ],
      },
      {
        id: 'terms',
        title: 'Terms that protect you',
        kind: 'copy',
        items: [
          { label: 'Payment', text: '50% deposit to confirm the booking. Balance due within [7] days of the content going live.' },
          { label: 'Revisions', text: 'Two rounds of revisions are included. Extra revisions are ₦[price] each.' },
          { label: 'Usage', text: 'Rates cover posting on my page only. Use of the content in paid ads or on brand channels is licensed separately.' },
          { label: 'Cancellation', text: 'Cancellations within [3] days of the shoot date forfeit the deposit.' },
        ],
      },
      {
        id: 'tips',
        title: 'Pro tips',
        kind: 'tips',
        items: [
          'Never quote on the spot. "Let me send over my rate card" sounds more professional and gives you time.',
          'Always get the brief, deliverables and payment terms in writing, even if it’s WhatsApp.',
          'Review your rates every six months, or after any post that does exceptionally well.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'brand-pitch-kit',
    title: 'Brand Pitch Kit',
    category: 'Brand & Business',
    type: 'script',
    niches: ['all'],
    summary: 'Pitch emails, a follow-up sequence and a 7-slide media kit outline to land paid brand deals.',
    outcome: 'Pitches that get replies from the brands you actually want to work with.',
    minutes: 20,
    level: 'Intermediate',
    platforms: ['Email', 'Instagram DMs', 'LinkedIn'],
    fields: [NAME, HANDLE, NICHE, AUDIENCE],
    sections: [
      {
        id: 'email',
        title: 'Pitch emails',
        kind: 'copy',
        items: [
          { label: 'Cold pitch', text: 'Subject: Content idea for [brand]’s [campaign / product]\n\nHi [name],\n\nI’m {{name}}, a {{niche}} creator ({{handle}}) with an audience of {{audience}}.\n\nI’ve been using [their product] for [time] and I have an idea: [one-sentence content idea], designed to [goal: drive sales / launch / awareness] with my audience.\n\nRecent results: [one specific result, e.g. a Reel with 40K views for a similar brand].\n\nCould I send over my media kit and rates?\n\nThanks,\n{{name}}' },
          { label: 'Warm pitch (they engaged with you)', text: 'Subject: Loved your comment on my post!\n\nHi [name],\n\nThank you for the love on my [post]. It made my week. I’d love to create something together for [product / campaign]. Here’s a quick idea: [idea].\n\nWould a short call this week work?\n\n{{name}}' },
          { label: 'Follow-up (5 days later)', text: 'Subject: Re: Content idea for [brand]\n\nHi [name], just bringing this back to the top of your inbox. Happy to adapt the idea to whatever you have coming up this quarter.\n\n{{name}}' },
          { label: 'Final follow-up (10 days later)', text: 'Hi [name], I’ll leave this here for now. If [brand] is planning creator work later this year, I’d love to be considered. My media kit is attached. Wishing the team a great month!' },
        ],
      },
      {
        id: 'kit',
        title: 'Media kit: 7 slides',
        kind: 'slides',
        items: [
          { title: '1 · Cover', text: 'Your name, niche, handle and your best photo.' },
          { title: '2 · About', text: 'Who you are and who your content is for, in 3 lines.' },
          { title: '3 · Audience', text: 'Followers per platform, age range, gender split, top cities.' },
          { title: '4 · Performance', text: 'Average views, engagement rate, best-performing post.' },
          { title: '5 · Past work', text: '3 brand collaborations with one result each.' },
          { title: '6 · Services & rates', text: 'Your rate card or "rates on request".' },
          { title: '7 · Contact', text: 'Email, WhatsApp, and how quickly you reply.' },
        ],
      },
      {
        id: 'find',
        title: 'Finding the right contact',
        kind: 'list',
        items: [
          'Check the brand’s Instagram bio and website for a "partnerships" or "PR" email.',
          'On LinkedIn, search "[brand] marketing manager" or "[brand] brand manager".',
          'Small brands: a polite DM to the main account is fine. Lead with the idea, not "collab?"',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'invoice-payment-terms',
    title: 'Invoice & Payment Terms Template',
    category: 'Brand & Business',
    type: 'template',
    niches: ['all'],
    summary: 'A clean invoice layout, payment terms in plain English, and polite reminder messages that get you paid.',
    outcome: 'Invoices that look professional and get paid on time.',
    minutes: 10,
    level: 'Beginner',
    platforms: ['Email', 'WhatsApp'],
    fields: [BRAND, NAME, WHATSAPP],
    sections: [
      {
        id: 'layout',
        title: 'What every invoice needs',
        kind: 'table',
        columns: ['Section', 'What goes in it'],
        rows: [
          ['Header', '{{brand}}, your logo, address or city, phone {{whatsapp}}, email'],
          ['Invoice details', 'Invoice number (e.g. INV-2026-014), issue date, due date'],
          ['Bill to', 'Client name, company, email'],
          ['Line items', 'Description · quantity · unit price · total'],
          ['Totals', 'Subtotal, any discount, VAT if you’re registered, total due in ₦'],
          ['Payment details', 'Bank name, account name, account number'],
          ['Terms', 'Due date, late-payment note, thank you'],
        ],
      },
      {
        id: 'terms',
        title: 'Terms you can copy',
        kind: 'copy',
        items: [
          { label: 'Standard', text: 'Payment is due within 7 days of the invoice date. Please use the invoice number as your payment reference.' },
          { label: 'Deposit', text: 'A 50% deposit is required to begin work. The balance is due on delivery.' },
          { label: 'Thank you', text: 'Thank you for choosing {{brand}}. It’s a pleasure working with you.' },
        ],
      },
      {
        id: 'reminders',
        title: 'Payment reminders',
        kind: 'copy',
        items: [
          { label: 'Due tomorrow', text: 'Hi [name], a friendly reminder that invoice [number] for ₦[amount] is due tomorrow. Let me know if you need anything from me. Thank you! — {{name}}' },
          { label: '3 days overdue', text: 'Hi [name], I hope all is well. Invoice [number] for ₦[amount] was due on [date]. Could you let me know when to expect payment? I’ve attached it again for convenience.' },
          { label: '14 days overdue', text: 'Hi [name], invoice [number] (₦[amount]) is now two weeks overdue. Please arrange payment by [date]. If there’s an issue, I’m happy to talk it through and agree a plan.' },
        ],
      },
      {
        id: 'tips',
        title: 'Pro tips',
        kind: 'tips',
        items: [
          'Number invoices in order so you can track who has paid.',
          'Send the invoice the same day the work is delivered, while the client is happy.',
          'Keep a simple spreadsheet: invoice, client, amount, due date, paid date.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'brand-brief-guide',
    title: 'Brand Brief Guide',
    category: 'Brand & Business',
    type: 'guide',
    niches: ['all'],
    summary: 'The questions to ask before any brand deal, and how to turn the answers into a clear one-page brief.',
    outcome: 'No surprises: both sides agree on deliverables, dates, usage and payment before you start.',
    minutes: 10,
    level: 'Intermediate',
    platforms: ['Brand deals'],
    fields: [NAME],
    sections: [
      {
        id: 'questions',
        title: 'Questions to ask the brand',
        kind: 'list',
        items: [
          'What is the goal: awareness, sales, app installs, or a launch?',
          'Who exactly is the target customer?',
          'What are the deliverables, platforms and posting dates?',
          'What must be said or shown? What must be avoided?',
          'Do you need to approve the content before it goes live? How many revision rounds?',
          'Will you use the content in ads or on your own channels? For how long?',
          'What is the budget, and what are the payment terms?',
          'Who is my contact, and how quickly do you give feedback?',
        ],
      },
      {
        id: 'brief',
        title: 'One-page brief template',
        kind: 'copy',
        items: [
          { text: 'Campaign: [name]\nBrand: [brand] · Contact: [name, email]\nCreator: {{name}}\n\nGoal: [goal]\nAudience: [target customer]\nKey message: [one sentence]\nMust include: [product shots, discount code, hashtag, link]\nAvoid: [competitors, claims, words]\n\nDeliverables: [e.g. 1 Reel + 3 Stories]\nDraft due: [date] · Live date: [date]\nRevisions: [number] rounds\nUsage: [organic only / paid ads for X days]\n\nFee: ₦[amount] · Payment: [terms]' },
        ],
      },
      {
        id: 'tips',
        title: 'Pro tips',
        kind: 'tips',
        items: [
          'Send the brief back to the brand and ask them to confirm it in writing.',
          'Disclose paid partnerships clearly (#ad or the paid partnership label). It protects you and the brand.',
          'If a brief asks you to say something you don’t believe, push back or walk away.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'bio-formulas',
    title: 'Instagram & TikTok Bio Formulas',
    category: 'Brand & Business',
    type: 'caption',
    niches: ['all'],
    free: true,
    summary: '15 bio formulas plus a link-in-bio structure that turns profile visitors into followers and customers.',
    outcome: 'A bio that tells people who you are, who you help and what to do next, in 150 characters.',
    minutes: 5,
    level: 'Beginner',
    platforms: ['Instagram', 'TikTok', 'X'],
    fields: [BRAND, PRODUCT, CITY, AUDIENCE, WHATSAPP],
    sections: [
      {
        id: 'structure',
        title: 'The 4-line structure',
        kind: 'table',
        columns: ['Line', 'Job', 'Example'],
        rows: [
          ['1', 'What you do', '{{product}} for {{audience}}'],
          ['2', 'Proof or difference', '✨ Handmade in {{city}} · 2,000+ happy customers'],
          ['3', 'Logistics', '🚚 Nationwide delivery · Orders: {{whatsapp}}'],
          ['4', 'Call to action', '👇 Shop the latest drop'],
        ],
      },
      {
        id: 'formulas',
        title: 'Bio formulas',
        kind: 'copy',
        items: [
          { label: 'Product brand', text: '{{product}} for {{audience}} 🖤\nMade in {{city}} · Delivery nationwide\n📲 Orders: {{whatsapp}}\n👇 New drop' },
          { label: 'Service', text: 'Helping {{audience}} [result]\n[Number]+ clients · Based in {{city}}\n📩 Bookings via link below' },
          { label: 'Creator', text: '[Topic] tips for {{audience}}\nNew [videos / posts] every [day]\n🤝 Brand collabs: [email]' },
          { label: 'Fashion', text: 'Ready-to-wear & custom pieces ✂️\nAso-ebi · Bridal · Everyday\n📍{{city}} · 🚚 Worldwide\nDM "SHOP" or WhatsApp {{whatsapp}}' },
          { label: 'Food / catering', text: '[Cuisine] that tastes like home 🍲\nSmall chops · Trays · Events\n📍{{city}} · Order 48h ahead\nWhatsApp {{whatsapp}}' },
          { label: 'Beauty', text: '[Service] by a certified [title] 💄\nHome service in {{city}}\nBooking: link below · {{whatsapp}}' },
          { label: 'Coach / consultant', text: 'I help {{audience}} [result] in [time]\nEx-[credential] · [number] people helped\nFree guide 👇' },
          { label: 'Short & bold', text: '{{brand}}. {{product}}. {{city}}.\nOrders 👇' },
        ],
      },
      {
        id: 'link',
        title: 'Your link-in-bio page',
        kind: 'steps',
        items: [
          { title: 'Top button: your main action', text: '"Shop the new drop" or "Book a session". Only one main action.' },
          { title: 'WhatsApp button', text: 'A wa.me link with a pre-filled message, e.g. "Hi {{brand}}, I’d like to order…".' },
          { title: 'Catalogue or price list', text: 'So people can browse without having to ask "how much?".' },
          { title: 'Reviews', text: 'A highlight or page of customer reviews.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'whatsapp-business-setup',
    title: 'WhatsApp Business Setup Guide',
    category: 'Brand & Business',
    type: 'guide',
    niches: ['all'],
    badge: 'New',
    summary: 'Set up WhatsApp Business properly: profile, catalogue, quick replies, labels, away messages and broadcasts.',
    outcome: 'A WhatsApp that sells for you, even when you’re busy or asleep.',
    minutes: 30,
    level: 'Beginner',
    platforms: ['WhatsApp Business'],
    fields: [BRAND, PRODUCT, CITY],
    sections: [
      {
        id: 'profile',
        title: 'Business profile',
        kind: 'steps',
        items: [
          { title: 'Name & photo', text: 'Use your logo as the profile photo and "{{brand}}" exactly as on Instagram.' },
          { title: 'Description', text: '"{{product}} · Delivery across {{city}} and nationwide · Orders open Mon–Sat."' },
          { title: 'Hours & address', text: 'Add business hours so customers know when to expect replies.' },
          { title: 'Links', text: 'Add your Instagram and website.' },
        ],
      },
      {
        id: 'messages',
        title: 'Automatic messages',
        kind: 'copy',
        items: [
          { label: 'Greeting message', text: 'Hi there! 👋 Welcome to {{brand}}. Browse our catalogue here: [catalogue link]\n\nTell us what you’re looking for and we’ll reply shortly.' },
          { label: 'Away message', text: 'Thanks for messaging {{brand}}! We’re closed right now and will reply first thing tomorrow (Mon–Sat, 9am–7pm). Feel free to leave your order details.' },
        ],
      },
      {
        id: 'quick',
        title: 'Quick replies to set up',
        intro: 'Settings → Business tools → Quick replies. Type "/" in a chat to use them.',
        kind: 'table',
        columns: ['Shortcut', 'Message'],
        rows: [
          ['/price', 'Your current price list or catalogue link'],
          ['/pay', 'Your bank details and "send a screenshot after payment"'],
          ['/delivery', 'Delivery areas, fees and timelines'],
          ['/sizes', 'Your size guide'],
          ['/thanks', 'Order confirmation and what happens next'],
        ],
      },
      {
        id: 'labels',
        title: 'Labels to track every customer',
        kind: 'list',
        items: [
          'New enquiry',
          'Awaiting payment',
          'Paid — to deliver',
          'Delivered',
          'VIP / repeat customer',
        ],
      },
      {
        id: 'broadcast',
        title: 'Broadcast etiquette',
        kind: 'tips',
        items: [
          'Only people who saved your number receive broadcasts. Ask happy customers to save it.',
          'Send no more than one or two broadcasts a week.',
          'Make every broadcast useful: new stock, a restock, or a genuine offer. Never just "hi".',
        ],
      },
    ],
  },
];

export default businessTools;
