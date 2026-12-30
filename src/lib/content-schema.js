/**
 * Single source of truth for every editable text, image and video on the site.
 *
 * The storefront reads values through `getContent(page)`, and the admin editor
 * builds its forms from this same file. To make something new editable, add a
 * field here and read it in the page: no admin code needs to change.
 */

const text = (label, def = "", o = {}) => ({ type: "text", label, default: def, ...o });
const area = (label, def = "", o = {}) => ({ type: "textarea", label, default: def, ...o });
const link = (label, def = "/", o = {}) => ({ type: "link", label, default: def, ...o });
const toggle = (label, def = true) => ({ type: "toggle", label, default: def });
const image = (label, src = "", alt = "", o = {}) => ({ type: "image", label, default: { src, alt }, ...o });
const video = (label, src = "") => ({ type: "video", label, default: src });
const icon = (label, def = "gem") => ({ type: "icon", label, default: def });
const products = (label, def = [], o = {}) => ({ type: "products", label, default: def, ...o });
const list = (label, itemName, fields, def = []) => ({ type: "list", label, itemName, fields, default: def });
const section = (label, fields, o = {}) => ({
  label,
  fields: o.canHide ? { enabled: toggle("Show this section"), ...fields } : fields,
});
const seo = (title, description, keywords = "", ogImage = "") => ({
  label: "SEO",
  seo: true,
  fields: {
    title: text("Meta title", title, { max: 60, hint: "Shown as the blue link on Google. Aim for under 60 characters." }),
    description: area("Meta description", description, { max: 160, hint: "Shown under the title on Google. Aim for 120 to 160 characters." }),
    keywords: text("Focus keywords", keywords, { hint: "Comma separated." }),
    ogImage: image("Social share image", ogImage, "", { hint: "1200 x 630 works best on WhatsApp and Facebook." }),
    canonical: text("Canonical URL", "", { hint: "Leave empty to use this page's own address." }),
    noindex: toggle("Hide this page from search engines", false),
  },
});

export const SEO_FIELDS = seo("", "").fields;

export const FAMILIES = [
  { value: "floral", label: "Floral" },
  { value: "woody", label: "Woody" },
  { value: "fresh", label: "Fresh" },
  { value: "amber", label: "Amber" },
  { value: "spicy", label: "Spicy" },
  { value: "gourmand", label: "Gourmand" },
];
export const CATEGORIES = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "unisex", label: "Unisex" },
];

const faqFields = { question: text("Question"), answer: area("Answer") };
const linkFields = { label: text("Label"), href: link("Link") };
const iconText = { icon: icon("Icon"), title: text("Title"), text: text("Text") };
const noImage = { src: "", alt: "" };

export const PAGES = {
  global: {
    label: "Header & footer",
    path: "/",
    sections: {
      announcement: section("Announcement bar", {
        enabled: toggle("Show announcement bar", false),
        text: text("Text", "Free delivery across India"),
        href: link("Link", "/shop"),
      }),
      header: section("Header", {
        logo: image("Logo", "/images/purefelt-logo.webp", "PUREFELT"),
        background: image("Header background", "/images/satin-header.webp", ""),
        shopLabel: text("Shop menu label", "Shop"),
        shopLinks: list("Shop dropdown links", "Link", linkFields, [
          { label: "All Fragrances", href: "/shop" },
          { label: "For Men", href: "/shop/men" },
          { label: "For Women", href: "/shop/women" },
          { label: "Unisex Scents", href: "/shop/unisex" },
        ]),
        leftLinks: list("Left menu links", "Link", linkFields, [
          { label: "Men", href: "/shop/men" },
          { label: "Women", href: "/shop/women" },
          { label: "Unisex", href: "/shop/unisex" },
          { label: "Discovery Sets", href: "/discovery-sets" },
        ]),
        rightLinks: list("Right menu links", "Link", linkFields, [
          { label: "Our Story", href: "/about" },
          { label: "Contact", href: "/contact" },
        ]),
        searchPlaceholder: text("Search placeholder", "Search fragrances, notes or moods"),
      }),
      footer: section("Footer", {
        logo: image("Logo (light)", "/images/purefelt-logo-light.webp", "PUREFELT"),
        background: image("Wave background", "/images/footer-wave.webp", ""),
        tagline: area("Tagline", "A fragrance brand for\nmodern individuals."),
        col1Title: text("Column 1 title", "Shop"),
        col1Links: list("Column 1 links", "Link", linkFields, [
          { label: "All Fragrances", href: "/shop" },
          { label: "Men", href: "/shop/men" },
          { label: "Women", href: "/shop/women" },
          { label: "Unisex", href: "/shop/unisex" },
          { label: "Discovery Sets", href: "/discovery-sets" },
        ]),
        col2Title: text("Column 2 title", "About"),
        col2Links: list("Column 2 links", "Link", linkFields, [
          { label: "Our Story", href: "/about" },
          { label: "The Collection", href: "/shop" },
          { label: "Contact Us", href: "/contact" },
        ]),
        col3Title: text("Column 3 title", "Support"),
        col3Links: list("Column 3 links", "Link", linkFields, [
          { label: "Track Order", href: "/track-order" },
          { label: "FAQs", href: "/faqs" },
          { label: "Shipping & Delivery", href: "/shipping-policy" },
          { label: "Returns & Exchange", href: "/returns-policy" },
          { label: "Privacy Policy", href: "/privacy-policy" },
          { label: "Terms & Conditions", href: "/terms-and-conditions" },
        ]),
        newsletterTitle: text("Newsletter title", "Stay in the Scented Loop"),
        newsletterText: area("Newsletter text", "Be the first to know about new launches, exclusive collections, and special offers."),
        newsletterPlaceholder: text("Newsletter placeholder", "Enter your email address"),
        newsletterSuccess: text("Newsletter success message", "Thank you. You are on the list."),
        copyright: text("Copyright line", "© {year} PUREFELT. All Rights Reserved.", { hint: "{year} is replaced with the current year." }),
      }),
    },
  },

  home: {
    label: "Home",
    path: "/",
    sections: {
      hero: section("Banner video", {
        video: video("Banner video", "/images/purefelt-hero.mp4"),
        poster: image("Cover image", "/images/hero-poster.webp", "PUREFELT perfume bottles on a stone podium", { hint: "Shown while the video loads and to visitors who turn off motion." }),
        eyebrow: text("Small heading", "PUREFELT"),
        heading: area("Main heading", "A Fragrance\nBeyond Ordinary"),
        text: area("Text", "Curated scents that capture emotion,\nstyle and individuality."),
        buttonLabel: text("Button text", "Shop the Collection"),
        buttonHref: link("Button link", "/shop"),
      }),
      features: section("Feature strip", {
        items: list("Features", "Feature", iconText, [
          { icon: "gem", title: "Premium Fragrances", text: "Long-lasting & refined" },
          { icon: "leaf", title: "Curated Collections", text: "For every personality" },
          { icon: "gift", title: "Luxury Packaging", text: "Perfect for gifting" },
          { icon: "truck", title: "Secure & Fast Delivery", text: "Across India" },
        ]),
      }, { canHide: true }),
      categories: section("Category arches", {
        items: list("Categories", "Category", { title: area("Title"), image: image("Image"), href: link("Link") }, [
          { title: "For\nMen", image: { src: "/images/fragrances-for-men.webp", alt: "Man in a green blazer, fragrances for men" }, href: "/shop/men" },
          { title: "For\nWomen", image: { src: "/images/fragrances-for-women.webp", alt: "Woman with gold earrings, fragrances for women" }, href: "/shop/women" },
          { title: "Unisex\nScents", image: { src: "/images/unisex-scents.webp", alt: "White flower on oud wood with drifting smoke" }, href: "/shop/unisex" },
        ]),
      }, { canHide: true }),
      collection: section("Signature Collection", {
        heading: text("Heading", "The Signature Collection"),
        subheading: text("Small heading", "OUR MOST LOVED FRAGRANCES"),
        products: products("Products to show", ["gucci-flora", "desire", "white-oudh"], { hint: "Prices, names and photos come from the product itself." }),
        buttonLabel: text("Add to bag button", "Add to Bag"),
      }, { canHide: true }),
      featured: section("Signature Fragrances", {
        eyebrow: text("Small heading", "FEATURED COLLECTION"),
        heading: area("Heading", "Signature\nFragrances"),
        text: area("Text", "Finely crafted scents that capture\nemotion, style and individuality."),
        buttonLabel: text("Button text", "Explore Signature"),
        buttonHref: link("Button link", "/shop"),
        background: image("Background", "/images/satin-ribbon-lily-amber.webp", ""),
        bottle: image("Bottle image", "/images/desire-perfume-bottle.webp", "PUREFELT Desire Eau de Parfum 50 mL bottle"),
        points: list("Highlights", "Highlight", { icon: icon("Icon"), title: area("Title") }, [
          { icon: "flower", title: "Long-lasting\nFragrance" },
          { icon: "gem", title: "Premium\nIngredients" },
          { icon: "leaf", title: "Unique\nBlends" },
        ]),
      }, { canHide: true }),
      discovery: section("Discovery Set", {
        eyebrow: text("Small heading", "DISCOVERY SET"),
        heading: text("Heading", "Explore. Discover. Decide."),
        text: area("Text", "A curated set of 4 signature fragrances (4 × 20 mL)\n— the perfect way to find your favourite PUREFELT scent."),
        buttonLabel: text("Button text", "Shop Discovery Set"),
        buttonHref: link("Button link", "/discovery-sets"),
        background: image("Background", "/images/purefelt-discovery-set.webp", "PUREFELT discovery set with four 20 mL perfumes"),
      }, { canHide: true }),
      quiz: section("Shop by mood", {
        heading: area("Heading", "Not Sure Which\nFragrance Suits You?"),
        text: area("Text", "Start with a mood you love and explore\nthe scents that match it."),
        buttonLabel: text("Button text", "Explore All Fragrances"),
        buttonHref: link("Button link", "/shop"),
        tiles: list("Mood tiles", "Tile", { title: text("Title"), subtitle: text("Subtitle"), image: image("Image"), href: link("Link") }, [
          { title: "FRESH", subtitle: "& ENERGETIC", image: { src: "/images/orange-green-leaves.webp", alt: "Orange slice with fresh green leaves" }, href: "/shop" },
          { title: "FLORAL", subtitle: "& ELEGANT", image: { src: "/images/peach-blossom.webp", alt: "Peach blossom with dew drops" }, href: "/shop?family=floral" },
          { title: "WOODY", subtitle: "& INTENSE", image: { src: "/images/oud-wood-smoke.webp", alt: "Oud wood with drifting smoke" }, href: "/shop?family=woody" },
        ]),
      }, { canHide: true }),
      story: section("Our Story", {
        eyebrow: text("Small heading", "OUR STORY"),
        heading: text("Heading", "The PUREFELT Philosophy"),
        text: area("Text", "Fragrances crafted for modern individuals who see scent as an extension of their personality. From everyday classics to distinctive signatures, each PUREFELT fragrance is designed to leave a lasting impression."),
        buttonLabel: text("Button text", "Discover Our Story"),
        buttonHref: link("Button link", "/about"),
        background: image("Background", "/images/dewy-lily-satin.webp", "Peach lily with dew drops on satin"),
      }, { canHide: true }),
      seo: seo("PUREFELT | Luxury Perfumes for Men & Women in India", "Shop PUREFELT Eau de Parfum for men, women and unisex. Curated, long-lasting scents, luxury gift packaging and delivery across India.", "perfume online India, luxury perfume, eau de parfum, perfume for men, perfume for women", "/images/purefelt-about-banner.webp"),
    },
  },

  about: {
    label: "Our Story",
    path: "/about",
    sections: {
      hero: section("Banner", {
        background: image("Background", "/images/purefelt-about-banner.webp", "PUREFELT Gucci Flora Eau de Parfum with lily, amber and oud wood"),
        eyebrow: text("Small heading", "OUR STORY"),
        heading: area("Heading", "A Fragrance\nBeyond Ordinary"),
        text: area("Text", "The story of PUREFELT – a passion for\ncrafting timeless fragrances that express\npersonality, emotion and individuality."),
      }),
      who: section("Who We Are", {
        image: image("Image", "/images/fragrance-laboratory.webp", "Perfume oils being blended in a laboratory"),
        heading: text("Heading", "Who We Are"),
        text: area("Text", "PUREFELT is a modern fragrance brand dedicated to creating premium, long-lasting scents for every personality. We blend fine ingredients, contemporary artistry and timeless olfactory traditions to bring you fragrances that truly feel personal."),
      }, { canHide: true }),
      values: section("Values strip", {
        items: list("Values", "Value", { icon: icon("Icon"), title: text("Title") }, [
          { icon: "leaf", title: "Premium Ingredients" },
          { icon: "flask", title: "Expert Craftsmanship" },
          { icon: "gem", title: "Elegant & Lasting" },
          { icon: "heart", title: "Everyday Luxury" },
        ]),
      }, { canHide: true }),
      philosophy: section("Our Philosophy", {
        image: image("Image", "/images/woman-white-lilies.webp", "Woman with gold earrings beside white lilies"),
        heading: text("Heading", "Our Philosophy"),
        text: area("Text", "A great fragrance does more than smell good — it completes your presence. At PUREFELT, we believe in scents that evoke emotion, create memories and leave a lasting impression."),
      }, { canHide: true }),
      promise: section("The PUREFELT Promise", {
        heading: text("Heading", "The PUREFELT Promise"),
        items: list("Promises", "Promise", { icon: icon("Icon"), title: text("Title") }, [
          { icon: "leaf", title: "Authentic Scents" },
          { icon: "box", title: "Luxury Packaging" },
          { icon: "shield", title: "Quality Assured" },
          { icon: "users", title: "Customer First" },
        ]),
      }, { canHide: true }),
      legacy: section("Our Legacy", {
        background: image("Background", "/images/purefelt-legacy.webp", "Perfume bottle on a stone podium with lily and oud"),
        heading: text("Heading", "Our Legacy"),
        text: area("Text", "A legacy built on trust, quality and a deep passion for fine fragrances. PUREFELT continues to create scents that stand the test of time."),
        buttonLabel: text("Button text", "Explore Our Legacy"),
        buttonHref: link("Button link", "/shop"),
      }, { canHide: true }),
      seo: seo("Our Story", "Meet PUREFELT, a modern fragrance brand creating premium, long-lasting scents that express personality, emotion and individuality.", "about PUREFELT, Indian perfume brand", "/images/purefelt-about-banner.webp"),
    },
  },

  shop: {
    label: "Shop: All",
    path: "/shop",
    sections: {
      banner: section("Banner", {
        background: image("Background", "/images/satin-header.webp", ""),
        image: image("Image", "/images/purefelt-perfume-trio.webp", "PUREFELT Gucci Flora, Desire and White Oudh perfumes"),
        eyebrow: text("Small heading", "THE COLLECTION"),
        heading: text("Heading", "All Fragrances"),
        text: area("Text", "Eau de Parfum for every mood, from soft florals to deep, smoky woods."),
      }),
      labels: section("Labels (all shop pages)", {
        all: text("All tab", "All"),
        familyLabel: text("Scent filter label", "Scent family"),
        sortLabel: text("Sort label", "Sort by"),
        addToBag: text("Add to bag button", "Add to Bag"),
        soldOut: text("Sold out button", "Sold Out"),
        emptyTitle: text("No results heading", "Nothing here just yet"),
        emptyText: area("No results text", "Try another scent family, or explore the full collection."),
        emptyButton: text("No results button", "View all fragrances"),
      }),
      copy: section("Text below products", {
        heading: text("Heading", "Perfumes made to feel personal"),
        text: area("Text", "Every PUREFELT Eau de Parfum comes in a faceted glass bottle with a crystal-style cap and gold collar. Choose a single 50 mL bottle, or start with a discovery set if you would like to live with a few scents before you decide.", { hint: "Good place for search keywords." }),
      }, { canHide: true }),
      seo: seo("Shop Perfumes Online", "Browse all PUREFELT perfumes. Eau de Parfum for men, women and unisex in floral, woody and amber scents, delivered across India.", "buy perfume online, eau de parfum India", "/images/purefelt-about-banner.webp"),
    },
  },

  men: categoryPage("Shop: Men", "/shop/men", "FOR MEN", "Fragrances for Men", "Warm, confident scents with depth and presence.", ["/images/fragrances-for-men.webp", "Man in a green blazer"], "Perfumes for Men", "Shop PUREFELT perfumes for men. Warm, long-lasting Eau de Parfum with luxury packaging, delivered across India.", "perfume for men, men's eau de parfum, long lasting perfume for men"),
  women: categoryPage("Shop: Women", "/shop/women", "FOR WOMEN", "Fragrances for Women", "Graceful florals and soft signatures for every day and every evening.", ["/images/fragrances-for-women.webp", "Woman with gold earrings"], "Perfumes for Women", "Shop PUREFELT perfumes for women. Elegant floral Eau de Parfum with luxury packaging, delivered across India.", "perfume for women, floral perfume, women's eau de parfum"),
  unisex: categoryPage("Shop: Unisex", "/shop/unisex", "UNISEX", "Unisex Scents", "Fragrances without labels. Wear what feels like you.", ["/images/unisex-scents.webp", "White flower on oud wood with drifting smoke"], "Unisex Perfumes", "Shop PUREFELT unisex perfumes, including White Oudh. Woody, long-lasting Eau de Parfum delivered across India.", "unisex perfume, oud perfume, white oudh"),

  discovery: {
    label: "Discovery Sets",
    path: "/discovery-sets",
    sections: {
      hero: section("Banner", {
        background: image("Background", "/images/purefelt-discovery-set.webp", "PUREFELT discovery set with four 20 mL perfumes"),
        eyebrow: text("Small heading", "DISCOVERY SET"),
        heading: area("Heading", "Four scents.\nOne that feels like you."),
        text: area("Text", "Live with each fragrance for a while. Wear it to work, to dinner, on a slow Sunday. Then choose your signature."),
        product: products("Main set", ["discovery-set"], { max: 1 }),
        buttonLabel: text("Add to bag button", "Add to Bag"),
        detailsLabel: text("Details link", "View full details"),
      }),
      inside: section("What's inside", {
        heading: text("Heading", "Inside the box"),
        items: list("Items", "Item", iconText, [
          { icon: "droplets", title: "Four 20 mL bottles", text: "Enough to wear each scent for weeks, not just once." },
          { icon: "box", title: "Slide-out sleeve", text: "Deep forest fading into burnt copper, with the PF monogram." },
          { icon: "gift", title: "Ready to gift", text: "A fitted tray holds every bottle in place." },
        ]),
      }, { canHide: true }),
      steps: section("How it works", {
        heading: text("Heading", "How to find your scent"),
        image: image("Image", "/images/peach-blossom.webp", "Peach blossom with dew drops"),
        items: list("Steps", "Step", { title: text("Title"), text: area("Text") }, [
          { title: "One scent a day", text: "Spray on your wrist and neck. Try not to mix two fragrances on the same day." },
          { title: "Give it time", text: "The first few minutes are only the opening. Notice how it feels after an hour, and again by evening." },
          { title: "Choose your signature", text: "The one you keep reaching for is the one. Pick it up in the 50 mL bottle." },
        ]),
        buttonLabel: text("Button text", "Shop 50 mL Bottles"),
        buttonHref: link("Button link", "/shop"),
      }, { canHide: true }),
      more: section("All sets", {
        heading: text("Heading", "All discovery sets"),
        subheading: text("Small heading", "FIND YOUR FAVOURITE"),
      }, { canHide: true }),
      faq: section("Questions", {
        heading: text("Heading", "Good to know"),
        items: list("Questions", "Question", faqFields, [
          { question: "How many fragrances are in the set?", answer: "Four, in 20 mL bottles." },
          { question: "Does it make a good gift?", answer: "Yes. The set arrives in its own printed sleeve with a fitted tray, so it is ready to give as it is." },
          { question: "Can I buy the full-size bottle later?", answer: "Yes. Our signature fragrances are available as 50 mL Eau de Parfum bottles in the shop." },
        ]),
      }, { canHide: true }),
      seo: seo("Perfume Discovery Set (4 × 20 mL)", "Try four PUREFELT signature fragrances in one luxury box. The 4 × 20 mL perfume discovery set is ideal for gifting or finding your scent.", "perfume discovery set, perfume gift set, perfume sample set India", "/images/purefelt-discovery-set.webp"),
    },
  },

  contact: {
    label: "Contact",
    path: "/contact",
    sections: {
      hero: section("Banner", {
        background: image("Background", "/images/dewy-lily-satin.webp", ""),
        eyebrow: text("Small heading", "CONTACT"),
        heading: area("Heading", "We would love\nto hear from you"),
        text: area("Text", "Ask about a scent, an order or a gift.\nWe read every message."),
      }),
      form: section("Form", {
        heading: text("Heading", "Send us a message"),
        text: area("Text", "Fill in the form and we will reply by email."),
        nameLabel: text("Name label", "Your name"),
        emailLabel: text("Email label", "Email address"),
        phoneLabel: text("Phone label", "Phone (optional)"),
        subjectLabel: text("Subject label", "What is this about?"),
        subjects: list("Subject options", "Option", { label: text("Label") }, [
          { label: "Help choosing a fragrance" }, { label: "My order" }, { label: "Gifting and bulk orders" }, { label: "Something else" },
        ]),
        messageLabel: text("Message label", "Your message"),
        buttonLabel: text("Button text", "Send Message"),
        successTitle: text("Success heading", "Message sent"),
        success: text("Success message", "Thank you. Your message has reached us and we will reply by email."),
      }),
      details: section("Contact details", {
        heading: text("Heading", "Reach us", { hint: "Email, phone, WhatsApp and address come from Settings. Anything left empty there stays hidden." }),
        text: area("Text", "Already ordered, or have a quick question? These may help sooner."),
        links: list("Quick links", "Link", { icon: icon("Icon"), ...linkFields }, [
          { icon: "truck", label: "Track your order", href: "/track-order" },
          { icon: "gift", label: "Shipping and delivery", href: "/shipping-policy" },
          { icon: "shield", label: "Returns and exchange", href: "/returns-policy" },
        ]),
        hours: text("Opening hours", ""),
        image: image("Image", "/images/woman-white-lilies.webp", "Woman with gold earrings beside white lilies"),
      }),
      faq: section("Questions", {
        heading: text("Heading", "Quick answers"),
        items: list("Questions", "Question", faqFields, [
          { question: "Where is my order?", answer: "Open Track Order in the footer and enter your order number with the email you used at checkout." },
          { question: "Which fragrance should I start with?", answer: "The discovery set is a good place to start. It lets you wear four scents at home before you choose a full bottle." },
        ]),
      }, { canHide: true }),
      seo: seo("Contact Us", "Get in touch with PUREFELT for help choosing a perfume, questions about your order, gifting and bulk enquiries.", "contact PUREFELT, perfume customer care"),
    },
  },

  product: {
    label: "Product page",
    path: "/shop",
    sections: {
      labels: section("Buttons and labels", {
        addToBag: text("Add to bag button", "Add to Bag"),
        buyNow: text("Buy now button", "Buy Now"),
        soldOut: text("Sold out button", "Sold Out"),
        lowStock: text("Low stock message", "Only {count} left", { hint: "{count} is replaced with the stock left." }),
        taxNote: text("Price note", "Inclusive of all taxes"),
        sizeLabel: text("Size label", "Size"),
        descriptionTitle: text("Description heading", "The Fragrance"),
        notesTitle: text("Notes heading", "Fragrance Notes"),
        relatedTitle: text("Related products heading", "You may also love"),
        relatedSubtitle: text("Related products small heading", "MORE FROM PUREFELT"),
        reviewsTitle: text("Reviews heading", "Customer Reviews"),
        noReviews: text("No reviews message", "No reviews yet. Be the first to share how it wears on you."),
      }),
      trust: section("Trust points", {
        items: list("Points", "Point", iconText, [
          { icon: "truck", title: "Delivery across India", text: "Tracked to your door" },
          { icon: "gift", title: "Luxury packaging", text: "Ready to gift" },
          { icon: "shield", title: "Secure checkout", text: "Your details stay private" },
        ]),
      }, { canHide: true }),
      care: section("How to wear", {
        heading: text("Heading", "How to wear it"),
        text: area("Text", "Spray on pulse points: wrists, neck and behind the ears. Let it settle without rubbing. Keep the bottle away from heat and direct sunlight."),
      }, { canHide: true }),
      shipping: section("Delivery information", {
        heading: text("Heading", "Delivery and returns"),
        text: area("Text", "We deliver across India. See our shipping and returns policies for full details."),
      }, { canHide: true }),
    },
  },

  checkout: {
    label: "Bag, checkout & account",
    path: "/cart",
    sections: {
      cart: section("Bag", {
        heading: text("Heading", "Your Bag"),
        emptyTitle: text("Empty bag heading", "Your bag is empty"),
        emptyText: area("Empty bag text", "Your next signature scent is waiting."),
        emptyButton: text("Empty bag button", "Shop the Collection"),
        checkoutButton: text("Checkout button", "Checkout"),
      }),
      checkout: section("Checkout", {
        heading: text("Heading", "Checkout"),
        codLabel: text("Cash on delivery label", "Cash on delivery"),
        codText: text("Cash on delivery text", "Pay when your order arrives."),
        onlineLabel: text("Online payment label", "Pay online"),
        onlineText: text("Online payment text", "UPI, cards, net banking and wallets."),
        button: text("Place order button", "Place Order"),
      }),
      success: section("Order confirmation", {
        heading: text("Heading", "Thank you for your order"),
        text: area("Text", "We are preparing it with care. Keep this page or your order number to check on progress."),
      }),
      wishlist: section("Wishlist", {
        heading: text("Heading", "Your Wishlist"),
        emptyTitle: text("Empty heading", "Nothing saved yet"),
        emptyText: area("Empty text", "Tap the heart on any fragrance to keep it here."),
      }),
      account: section("Account", {
        loginHeading: text("Sign in heading", "Welcome back"),
        loginText: text("Sign in text", "Sign in to see your orders and saved scents."),
        registerHeading: text("Create account heading", "Create your account"),
        registerText: text("Create account text", "Faster checkout, order history and your wishlist in one place."),
        image: image("Image", "/images/oud-wood-smoke.webp", "Oud wood with drifting smoke"),
      }),
      track: section("Track order", {
        heading: text("Heading", "Track your order"),
        text: area("Text", "Enter your order number and the email you used at checkout."),
      }),
      notFound: section("Page not found", {
        heading: text("Heading", "This page has drifted away"),
        text: area("Text", "The page you are looking for has moved or no longer exists."),
        buttonLabel: text("Button text", "Back to Home"),
      }),
    },
  },
};

function categoryPage(label, path, eyebrow, heading, intro, img, title, description, keywords) {
  return {
    label,
    path,
    sections: {
      banner: section("Banner", {
        background: image("Background", "/images/satin-header.webp", ""),
        image: image("Image", img[0], img[1]),
        eyebrow: text("Small heading", eyebrow),
        heading: text("Heading", heading),
        text: area("Text", intro),
      }),
      copy: section("Text below products", {
        heading: text("Heading", ""),
        text: area("Text", "", { hint: "Good place for search keywords. Hidden while empty." }),
      }, { canHide: true }),
      seo: seo(title, description, keywords, img[0]),
    },
  };
}

const clone = (v) => (v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v);

/** Coerces an untrusted or missing value into the shape a field expects. */
export function normalizeField(field, value) {
  const missing = value === undefined || value === null;
  switch (field.type) {
    case "toggle":
      return missing ? field.default : value === true;
    case "image":
      if (missing) return clone(field.default);
      return { src: safeUrl(value.src), alt: String(value.alt ?? "").slice(0, 300) };
    case "video":
    case "link":
      return missing ? field.default : safeUrl(value);
    case "products":
      return (Array.isArray(value) ? value : clone(field.default)).map(String).slice(0, field.max || 24);
    case "list":
      return (Array.isArray(value) ? value : clone(field.default))
        .slice(0, 60)
        .map((item) => normalizeFields(field.fields, item || {}));
    default:
      return missing ? field.default : String(value).slice(0, 10000);
  }
}

export function normalizeFields(fields, value = {}) {
  return Object.fromEntries(Object.entries(fields).map(([key, f]) => [key, normalizeField(f, value?.[key])]));
}

export function normalizePage(pageKey, saved = {}) {
  return Object.fromEntries(
    Object.entries(PAGES[pageKey].sections).map(([key, s]) => [key, normalizeFields(s.fields, saved?.[key])])
  );
}

/** Blocks javascript: and other unsafe schemes in admin-entered URLs. */
export function safeUrl(value) {
  const url = String(value ?? "").trim().slice(0, 2000);
  if (!url || url.startsWith("/") || url.startsWith("#")) return url;
  return /^(https?:|mailto:|tel:)/i.test(url) ? url : "";
}
